import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';

/**
 * Products dilimi e2e (PRODUCTS-CONTRACT.md).
 * Calisan Postgres (docker-compose.dev.yml) + kosulmus migration ister.
 * Test kendi tenant'larini acar ve sonunda temizler; seed verisine dokunmaz.
 */
describe('Products (e2e)', () => {
  let app: INestApplication<App>;
  let adminDataSource: DataSource;
  let ownerToken: string;
  let memberToken: string;
  let otherTenantToken: string;
  const tenantIds: string[] = [];

  const OWNER = {
    email: 'owner@e2e-products.local',
    password: 'e2e-owner-1234',
  };
  const MEMBER = {
    email: 'member@e2e-products.local',
    password: 'e2e-member-1234',
  };

  async function createTenantWithUsers(
    slug: string,
    users: Array<{ email: string; password: string; role: string }>,
  ) {
    const rows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO tenants (slug, name) VALUES ($1, $2) RETURNING id`,
      [slug, 'E2E ' + slug],
    );
    const tenantId = rows[0].id;
    tenantIds.push(tenantId);

    for (const user of users) {
      const hash = await bcrypt.hash(user.password, 4);
      await adminDataSource.query(
        `INSERT INTO users (tenant_id, email, password_hash, role) VALUES ($1, $2, $3, $4)`,
        [tenantId, user.email, hash, user.role],
      );
    }

    return tenantId;
  }

  async function login(
    tenantSlug: string,
    email: string,
    password: string,
  ): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ tenantSlug, email, password })
      .expect(200);
    return (response.body as { accessToken: string }).accessToken;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    adminDataSource = new DataSource({
      type: 'postgres',
      url: process.env.DATABASE_ADMIN_URL,
    });
    await adminDataSource.initialize();

    await createTenantWithUsers('e2e-products', [
      { ...OWNER, role: 'owner' },
      { ...MEMBER, role: 'member' },
    ]);
    await createTenantWithUsers('e2e-products-other', [
      { ...OWNER, role: 'owner' },
    ]);

    ownerToken = await login('e2e-products', OWNER.email, OWNER.password);
    memberToken = await login('e2e-products', MEMBER.email, MEMBER.password);
    otherTenantToken = await login(
      'e2e-products-other',
      OWNER.email,
      OWNER.password,
    );
  });

  afterAll(async () => {
    for (const tenantId of tenantIds) {
      await adminDataSource.query(`DELETE FROM products WHERE tenant_id = $1`, [
        tenantId,
      ]);
      await adminDataSource.query(`DELETE FROM users WHERE tenant_id = $1`, [
        tenantId,
      ]);
      await adminDataSource.query(`DELETE FROM tenants WHERE id = $1`, [
        tenantId,
      ]);
    }
    await adminDataSource.destroy();
    await app.close();
  });

  it('token olmadan 401 doner', () => {
    return request(app.getHttpServer()).get('/products').expect(401);
  });

  it('owner urun olusturur, member okur ama yazamaz', async () => {
    const created = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ productCode: 'E2E-001', name: 'E2E Urunu', unit: 'adet' })
      .expect(201);

    const product = created.body as {
      id: string;
      rfidPolicy: string;
      status: string;
    };
    expect(product.rfidPolicy).toBe('optional');
    expect(product.status).toBe('active');

    const list = await request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(200);
    expect((list.body as { page: { total: number } }).page.total).toBe(1);

    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productCode: 'E2E-002', name: 'Yetkisiz', unit: 'adet' })
      .expect(403);
  });

  it('ayni productCode 409 doner', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ productCode: 'E2E-001', name: 'Kopya', unit: 'adet' })
      .expect(409);
  });

  it('arama ve status filtresi calisir', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ productCode: 'E2E-ARSIV', name: 'Arsivlik Urun', unit: 'kutu' })
      .expect(201);

    const search = await request(app.getHttpServer())
      .get('/products?search=arsivlik')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    const searchBody = search.body as {
      items: Array<{ id: string; productCode: string }>;
    };
    expect(searchBody.items).toHaveLength(1);
    expect(searchBody.items[0].productCode).toBe('E2E-ARSIV');

    await request(app.getHttpServer())
      .patch(`/products/${searchBody.items[0].id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'archived' })
      .expect(200);

    const activeOnly = await request(app.getHttpServer())
      .get('/products?search=arsivlik')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect((activeOnly.body as { items: unknown[] }).items).toHaveLength(0);

    const archived = await request(app.getHttpServer())
      .get('/products?search=arsivlik&status=archived')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect((archived.body as { items: unknown[] }).items).toHaveLength(1);
  });

  it('baska tenant urunu goremez (404) ve listesinde gormez', async () => {
    const list = await request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    const anyProductId = (list.body as { items: Array<{ id: string }> })
      .items[0].id;

    await request(app.getHttpServer())
      .get(`/products/${anyProductId}`)
      .set('Authorization', `Bearer ${otherTenantToken}`)
      .expect(404);

    const otherList = await request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${otherTenantToken}`)
      .expect(200);
    expect((otherList.body as { page: { total: number } }).page.total).toBe(0);
  });

  it('gecersiz body 400 doner', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Kodsuz urun' })
      .expect(400);
  });
});
