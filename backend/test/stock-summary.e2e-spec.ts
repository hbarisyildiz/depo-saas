import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';

interface SummaryRow {
  productId: string;
  productCode: string;
  quantity: number;
  rfidSummary: { taggedQuantity: number; manualQuantity: number; mode: string };
  traceSummary: {
    areaLabel: string | null;
    lastMovementAt: string | null;
    lastInboundAt: string | null;
    lastOutboundAt: string | null;
  };
  attention: { level: string; label: string };
}

interface SummaryResponse {
  items: SummaryRow[];
  page: { limit: number; offset: number; hasMore: boolean; total: number };
}

describe('Stock summary (e2e)', () => {
  let app: INestApplication<App>;
  let adminDataSource: DataSource;
  let token: string;
  let otherToken: string;
  const tenantIds: string[] = [];

  async function createTenant(slug: string, email: string) {
    const rows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO tenants (slug, name) VALUES ($1, $2) RETURNING id`,
      [slug, 'E2E ' + slug],
    );
    tenantIds.push(rows[0].id);
    const hash = await bcrypt.hash('e2e-sifre-1234', 4);
    const userRows: Array<{ id: string }> = await adminDataSource.query(
      `INSERT INTO users (tenant_id, email, password_hash, role) VALUES ($1, $2, $3, 'member') RETURNING id`,
      [rows[0].id, email, hash],
    );
    return { tenantId: rows[0].id, userId: userRows[0].id };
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

    const { tenantId, userId } = await createTenant(
      'e2e-summary',
      'member@e2e-summary.local',
    );
    await createTenant('e2e-summary-other', 'member@e2e-summary-other.local');

    // Urun A: giris + cikis + lokasyonlu hareket. Urun B: hic hareket yok (sifir stok).
    const productRows: Array<{ id: string }> = await adminDataSource.query(
      `
        INSERT INTO products (tenant_id, product_code, name, barcode, unit)
        VALUES ($1, 'SUM-A', 'Ozet Urun A', '869SUMA', 'adet'),
               ($1, 'SUM-B', 'Ozet Urun B', '869SUMB', 'kutu')
        RETURNING id
      `,
      [tenantId],
    );
    const productA = productRows[0].id;

    await adminDataSource.query(
      `INSERT INTO inventory (tenant_id, product_id, quantity) VALUES ($1, $2, 7)`,
      [tenantId, productA],
    );
    await adminDataSource.query(
      `
        INSERT INTO movements (tenant_id, product_id, type, quantity, quantity_change, location_label, occurred_at, created_by_user_id)
        VALUES ($1, $2, 'in', 10, 10, 'Ana raf', now() - interval '20 minutes', $3),
               ($1, $2, 'out', 3, -3, NULL, now() - interval '10 minutes', $3)
      `,
      [tenantId, productA, userId],
    );

    token = await login('e2e-summary', 'member@e2e-summary.local');
    otherToken = await login(
      'e2e-summary-other',
      'member@e2e-summary-other.local',
    );
  });

  afterAll(async () => {
    for (const tenantId of tenantIds) {
      for (const table of ['movements', 'inventory', 'products', 'users']) {
        await adminDataSource.query(
          `DELETE FROM ${table} WHERE tenant_id = $1`,
          [tenantId],
        );
      }
      await adminDataSource.query(`DELETE FROM tenants WHERE id = $1`, [
        tenantId,
      ]);
    }
    await adminDataSource.destroy();
    await app.close();
  });

  it('dashboard-summary kontrata uygun doner', async () => {
    const response = await request(app.getHttpServer())
      .get('/customer/dashboard-summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = response.body as {
      totalProducts: number;
      totalStock: number;
      rfidSummary: { taggedQuantity: number; manualQuantity: number };
      attention: { zeroStockCount: number };
      today: { inCount: number; outCount: number };
      lastMovement: { type: string; productName: string } | null;
    };

    expect(body.totalProducts).toBe(2);
    expect(body.totalStock).toBe(7);
    expect(body.rfidSummary).toEqual({ taggedQuantity: 0, manualQuantity: 7 });
    expect(body.attention.zeroStockCount).toBe(1);
    expect(body.today.inCount).toBe(1);
    expect(body.today.outCount).toBe(1);
    expect(body.lastMovement).not.toBeNull();
    expect(body.lastMovement!.type).toBe('out');
    expect(body.lastMovement!.productName).toBe('Ozet Urun A');

    // Izolasyon: diger tenant bos ozet gorur
    const other = await request(app.getHttpServer())
      .get('/customer/dashboard-summary')
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(200);
    const otherBody = other.body as {
      totalProducts: number;
      lastMovement: unknown;
    };
    expect(otherBody.totalProducts).toBe(0);
    expect(otherBody.lastMovement).toBeNull();
  });

  it('detay endpoint kontrata uygun doner (Bolum 11)', async () => {
    const list = await request(app.getHttpServer())
      .get('/inventory/stock-summary?search=SUM-A')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const productId = (list.body as SummaryResponse).items[0].productId;

    const detail = await request(app.getHttpServer())
      .get(`/inventory/stock-summary/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = detail.body as SummaryRow & {
      firstMovementAt: string | null;
      recentMovements: Array<{ type: string; quantityChange: number }>;
    };

    expect(body.quantity).toBe(7);
    expect(body.traceSummary.areaLabel).toBe('Ana raf');
    expect(body.firstMovementAt).toBeTruthy();
    expect(body.recentMovements).toHaveLength(2);
    expect(body.recentMovements[0].type).toBe('out');
    expect(body.recentMovements[0].quantityChange).toBe(-3);

    // Baska tenant ayni urunu goremez
    await request(app.getHttpServer())
      .get(`/inventory/stock-summary/${productId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(404);

    // Gecersiz uuid 400
    await request(app.getHttpServer())
      .get('/inventory/stock-summary/gecersiz-id')
      .set('Authorization', `Bearer ${token}`)
      .expect(400);
  });

  it('kontrata uygun satirlar doner (quantity, trace, rfid, attention)', async () => {
    const response = await request(app.getHttpServer())
      .get('/inventory/stock-summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const body = response.body as SummaryResponse;

    expect(body.page.total).toBe(2);
    const rowA = body.items.find((item) => item.productCode === 'SUM-A')!;
    const rowB = body.items.find((item) => item.productCode === 'SUM-B')!;

    expect(rowA.quantity).toBe(7);
    expect(rowA.rfidSummary).toEqual({
      taggedQuantity: 0,
      manualQuantity: 7,
      mode: 'manual',
    });
    expect(rowA.traceSummary.areaLabel).toBe('Ana raf');
    expect(rowA.traceSummary.lastMovementAt).toBeTruthy();
    expect(rowA.traceSummary.lastInboundAt).toBeTruthy();
    expect(rowA.traceSummary.lastOutboundAt).toBeTruthy();
    expect(
      new Date(rowA.traceSummary.lastOutboundAt!).getTime(),
    ).toBeGreaterThan(new Date(rowA.traceSummary.lastInboundAt!).getTime());
    expect(rowA.attention).toEqual({ level: 'normal', label: 'Guncel' });

    expect(rowB.quantity).toBe(0);
    expect(rowB.traceSummary.lastMovementAt).toBeNull();
    expect(rowB.attention).toEqual({ level: 'review', label: 'Stokta yok' });
  });

  it('search, status ve location filtreleri calisir', async () => {
    const bySearch = await request(app.getHttpServer())
      .get('/inventory/stock-summary?search=SUM-B')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((bySearch.body as SummaryResponse).page.total).toBe(1);

    const active = await request(app.getHttpServer())
      .get('/inventory/stock-summary?status=active')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((active.body as SummaryResponse).items[0].productCode).toBe('SUM-A');
    expect((active.body as SummaryResponse).page.total).toBe(1);

    const attention = await request(app.getHttpServer())
      .get('/inventory/stock-summary?status=attention')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((attention.body as SummaryResponse).items[0].productCode).toBe(
      'SUM-B',
    );

    const byLocation = await request(app.getHttpServer())
      .get('/inventory/stock-summary?location=ana')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((byLocation.body as SummaryResponse).page.total).toBe(1);
    expect((byLocation.body as SummaryResponse).items[0].productCode).toBe(
      'SUM-A',
    );
  });

  it('rfid=manual tum stok, tagged/mixed bos doner (Faz 3 oncesi)', async () => {
    const manual = await request(app.getHttpServer())
      .get('/inventory/stock-summary?rfid=manual')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((manual.body as SummaryResponse).page.total).toBe(2);

    const tagged = await request(app.getHttpServer())
      .get('/inventory/stock-summary?rfid=tagged')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect((tagged.body as SummaryResponse).page.total).toBe(0);
  });

  it('sayfalama ve tenant izolasyonu calisir', async () => {
    const paged = await request(app.getHttpServer())
      .get('/inventory/stock-summary?limit=1&offset=0')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const pagedBody = paged.body as SummaryResponse;
    expect(pagedBody.items).toHaveLength(1);
    expect(pagedBody.page.hasMore).toBe(true);

    const other = await request(app.getHttpServer())
      .get('/inventory/stock-summary')
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(200);
    expect((other.body as SummaryResponse).page.total).toBe(0);
  });
});
