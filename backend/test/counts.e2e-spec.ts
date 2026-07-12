import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';

/**
 * Hizli sayim e2e (COUNT-CONTRACT.md). Kendi tenant'ini acar ve temizler.
 */
describe('Count sessions (e2e)', () => {
  let app: INestApplication<App>;
  let adminDataSource: DataSource;
  let token: string;
  let tenantId: string;
  let productA: string;
  let productB: string;
  const tenantIds: string[] = [];

  function api() {
    return Promise.resolve(request(app.getHttpServer()));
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

    const tenantRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO tenants (slug, name) VALUES ('e2e-counts', 'E2E Counts') RETURNING id`,
    );
    tenantId = tenantRows[0].id;
    tenantIds.push(tenantId);

    const hash = await bcrypt.hash('e2e-sifre-1234', 4);
    const userRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO users (tenant_id, email, password_hash, role) VALUES ($1, 'member@e2e-counts.local', $2, 'member') RETURNING id`,
      [tenantId, hash],
    );

    const productRows: Array<{ id: string }> = await adminDataSource.query(
      `
        INSERT INTO products (tenant_id, product_code, name, unit)
        VALUES ($1, 'CNT-A', 'Sayim Urun A', 'adet'), ($1, 'CNT-B', 'Sayim Urun B', 'adet')
        RETURNING id
      `,
      [tenantId],
    );
    productA = productRows[0].id;
    productB = productRows[1].id;

    // A: 10 adet stok; B: hic stok kaydi yok
    await adminDataSource.query(
      `INSERT INTO inventory (tenant_id, product_id, quantity) VALUES ($1, $2, 10)`,
      [tenantId, productA],
    );
    await adminDataSource.query(
      `
        INSERT INTO movements (tenant_id, product_id, type, quantity, quantity_change, occurred_at, created_by_user_id)
        VALUES ($1, $2, 'in', 10, 10, now() - interval '30 minutes', $3)
      `,
      [tenantId, productA, userRows[0].id],
    );

    const login = await (
      await api()
    )
      .post('/auth/login')
      .send({
        tenantSlug: 'e2e-counts',
        email: 'member@e2e-counts.local',
        password: 'e2e-sifre-1234',
      })
      .expect(200);
    token = (login.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    for (const id of tenantIds) {
      for (const table of [
        'count_entries',
        'count_sessions',
        'movements',
        'inventory',
        'products',
        'users',
      ]) {
        await adminDataSource.query(
          `DELETE FROM ${table} WHERE tenant_id = $1`,
          [id],
        );
      }
      await adminDataSource.query(`DELETE FROM tenants WHERE id = $1`, [id]);
    }
    await adminDataSource.destroy();
    await app.close();
  });

  it('tam yasam dongusu: baslat -> say -> tamamla -> stok duzelir', async () => {
    const started = await (
      await api()
    )
      .post('/count-sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ locationLabel: 'Ana raf' })
      .expect(201);
    const sessionId = (started.body as { id: string; status: string }).id;
    expect((started.body as { status: string }).status).toBe('open');

    // A: 10 bekleniyor, 7 sayildi (eksik). B: 0 bekleniyor, 2 sayildi (beklenmeyen).
    await (
      await api()
    )
      .put(`/count-sessions/${sessionId}/entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: productA, countedQuantity: 7 })
      .expect(200);
    await (
      await api()
    )
      .put(`/count-sessions/${sessionId}/entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: productB, countedQuantity: 2 })
      .expect(200);

    // Ayni urun tekrar sayilirsa uzerine yazilir
    await (
      await api()
    )
      .put(`/count-sessions/${sessionId}/entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: productA, countedQuantity: 8 })
      .expect(200);

    const detail = await (
      await api()
    )
      .get(`/count-sessions/${sessionId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const detailBody = detail.body as {
      summary: {
        counted: number;
        matched: number;
        missing: number;
        unexpected: number;
      };
      entries: Array<{ productId: string; status: string; delta: number }>;
    };
    expect(detailBody.summary.counted).toBe(2);
    expect(detailBody.summary.missing).toBe(1);
    expect(detailBody.summary.unexpected).toBe(1);
    const entryA = detailBody.entries.find(
      (entry) => entry.productId === productA,
    )!;
    expect(entryA.delta).toBe(-2);
    expect(entryA.status).toBe('missing');

    const completed = await (
      await api()
    )
      .post(`/count-sessions/${sessionId}/complete`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const completedBody = completed.body as {
      session: { status: string };
      applied: Array<{
        productId: string;
        delta: number;
        previousQuantity: number;
      }>;
    };
    expect(completedBody.session.status).toBe('completed');
    expect(completedBody.applied).toHaveLength(2);

    // Stoklar duzeltildi mi: A=8, B=2; duzeltme hareketleri deftere yazildi mi
    const summary = await (
      await api()
    )
      .get('/inventory/stock-summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const rows = (
      summary.body as {
        items: Array<{ productCode: string; quantity: number }>;
      }
    ).items;
    expect(rows.find((row) => row.productCode === 'CNT-A')!.quantity).toBe(8);
    expect(rows.find((row) => row.productCode === 'CNT-B')!.quantity).toBe(2);

    const movements = await (
      await api()
    )
      .get('/movements')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const notes = (
      movements.body as { items: Array<{ note: string | null }> }
    ).items
      .map((item) => item.note)
      .filter((note) => note && note.includes('Sayim duzeltmesi'));
    expect(notes).toHaveLength(2);

    // Kapali oturuma giris/complete 409
    await (
      await api()
    )
      .put(`/count-sessions/${sessionId}/entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: productA, countedQuantity: 5 })
      .expect(409);
    await (
      await api()
    )
      .post(`/count-sessions/${sessionId}/complete`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);
  });

  it('cancel hicbir duzeltme uygulamaz', async () => {
    const started = await (
      await api()
    )
      .post('/count-sessions')
      .set('Authorization', `Bearer ${token}`)
      .expect(201);
    const sessionId = (started.body as { id: string }).id;

    await (
      await api()
    )
      .put(`/count-sessions/${sessionId}/entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: productA, countedQuantity: 0 })
      .expect(200);

    await (
      await api()
    )
      .post(`/count-sessions/${sessionId}/cancel`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const summary = await (
      await api()
    )
      .get('/inventory/stock-summary?search=CNT-A')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(
      (summary.body as { items: Array<{ quantity: number }> }).items[0]
        .quantity,
    ).toBe(8);
  });
});
