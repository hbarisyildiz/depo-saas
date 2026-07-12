import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';

/**
 * Movements dilimi e2e (MOVEMENTS-CONTRACT.md).
 * Calisan Postgres + kosulmus migration ister; kendi tenant'ini acar ve temizler.
 */
describe('Movements (e2e)', () => {
  let app: INestApplication<App>;
  let adminDataSource: DataSource;
  let memberToken: string;
  let otherTenantToken: string;
  let productId: string;
  let archivedProductId: string;
  const tenantIds: string[] = [];

  async function createTenant(slug: string, email: string, role: string) {
    const rows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO tenants (slug, name) VALUES ($1, $2) RETURNING id`,
      [slug, 'E2E ' + slug],
    );
    tenantIds.push(rows[0].id);
    const hash = await bcrypt.hash('e2e-sifre-1234', 4);
    await adminDataSource.query(
      `INSERT INTO users (tenant_id, email, password_hash, role) VALUES ($1, $2, $3, $4)`,
      [rows[0].id, email, hash, role],
    );
    return rows[0].id;
  }

  async function login(tenantSlug: string, email: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ tenantSlug, email, password: 'e2e-sifre-1234' })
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

    const tenantId = await createTenant(
      'e2e-movements',
      'member@e2e-movements.local',
      'member',
    );
    await createTenant(
      'e2e-movements-other',
      'owner@e2e-movements-other.local',
      'owner',
    );

    const productRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO products (tenant_id, product_code, name, unit) VALUES ($1, 'MOV-001', 'Hareket Urunu', 'adet') RETURNING id`,
      [tenantId],
    );
    productId = productRows[0].id;

    const archivedRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO products (tenant_id, product_code, name, unit, status) VALUES ($1, 'MOV-ARC', 'Arsivli Urun', 'adet', 'archived') RETURNING id`,
      [tenantId],
    );
    archivedProductId = archivedRows[0].id;

    memberToken = await login('e2e-movements', 'member@e2e-movements.local');
    otherTenantToken = await login(
      'e2e-movements-other',
      'owner@e2e-movements-other.local',
    );
  });

  afterAll(async () => {
    for (const tenantId of tenantIds) {
      await adminDataSource.query(
        `DELETE FROM movements WHERE tenant_id = $1`,
        [tenantId],
      );
      await adminDataSource.query(
        `DELETE FROM inventory WHERE tenant_id = $1`,
        [tenantId],
      );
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

  it('member giris hareketi yazar, stok birikir', async () => {
    const first = await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId, type: 'in', quantity: 10, locationLabel: 'Ana raf' })
      .expect(201);
    expect(
      (first.body as { inventory: { quantity: number } }).inventory.quantity,
    ).toBe(10);

    const second = await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId, type: 'in', quantity: 5 })
      .expect(201);
    expect(
      (second.body as { inventory: { quantity: number } }).inventory.quantity,
    ).toBe(15);
  });

  it('cikis stok dusurur, yetersiz stok 409 doner', async () => {
    const out = await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId, type: 'out', quantity: 12 })
      .expect(201);
    expect(
      (out.body as { inventory: { quantity: number } }).inventory.quantity,
    ).toBe(3);

    const insufficient = await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId, type: 'out', quantity: 4 })
      .expect(409);
    expect((insufficient.body as { message: string }).message).toContain(
      'mevcut adet 3',
    );
  });

  it('hic stok kaydi olmayan urunden cikis 409 doner', async () => {
    const rows: Array<{ id: string }> = await adminDataSource.query(
      `SELECT tenant_id FROM products WHERE id = $1`,
      [productId],
    );
    const freshRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO products (tenant_id, product_code, name, unit) VALUES ($1, 'MOV-BOS', 'Stoksuz Urun', 'adet') RETURNING id`,
      [(rows[0] as unknown as { tenant_id: string }).tenant_id],
    );

    await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId: freshRows[0].id, type: 'out', quantity: 1 })
      .expect(409);
  });

  it('arsivli urune hareket 409, baska tenant urunune 404 doner', async () => {
    await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId: archivedProductId, type: 'in', quantity: 1 })
      .expect(409);

    await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${otherTenantToken}`)
      .send({ productId, type: 'in', quantity: 1 })
      .expect(404);
  });

  it('gelecek tarihli hareket 400 doner', async () => {
    const future = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    await request(app.getHttpServer())
      .post('/movements')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ productId, type: 'in', quantity: 1, occurredAt: future })
      .expect(400);
  });

  it('hareket listesi filtreler ve izole eder', async () => {
    const list = await request(app.getHttpServer())
      .get(`/movements?productId=${productId}`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(200);
    const body = list.body as {
      items: Array<{ type: string; quantityChange: number }>;
      page: { total: number };
    };
    expect(body.page.total).toBe(3);
    expect(body.items[0].type).toBe('out');
    expect(body.items[0].quantityChange).toBe(-12);

    const onlyIn = await request(app.getHttpServer())
      .get(`/movements?productId=${productId}&type=in`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(200);
    expect((onlyIn.body as { page: { total: number } }).page.total).toBe(2);

    const otherList = await request(app.getHttpServer())
      .get('/movements')
      .set('Authorization', `Bearer ${otherTenantToken}`)
      .expect(200);
    expect((otherList.body as { page: { total: number } }).page.total).toBe(0);
  });
});
