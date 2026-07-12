import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';

/**
 * Dev seed: demo tenant + owner kullanici.
 * depo_admin ile kosulur (RLS bypass); yalnizca lokal gelistirme icindir.
 */
async function seed() {
  const adminUrl = process.env.DATABASE_ADMIN_URL;
  if (!adminUrl) {
    throw new Error('DATABASE_ADMIN_URL tanimli degil.');
  }

  const dataSource = new DataSource({ type: 'postgres', url: adminUrl });
  await dataSource.initialize();

  try {
    const tenantRows: Array<{ id: string }> = await dataSource.query(
      `
        INSERT INTO tenants (slug, name, plan, status, entitlements)
        VALUES ($1, $2, $3, 'active', $4::jsonb)
        ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
        RETURNING id
      `,
      [
        'nova',
        'Nova Eczanesi',
        'basic',
        JSON.stringify({ maxUsers: 5, maxLocations: 1, rfidEnabled: true }),
      ],
    );
    const tenantId = tenantRows[0].id;

    const passwordHash = await bcrypt.hash('nova-demo-2026', 10);
    await dataSource.query(
      `
        INSERT INTO users (tenant_id, email, password_hash, full_name, role)
        VALUES ($1, $2, $3, $4, 'owner')
        ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = EXCLUDED.password_hash
      `,
      [tenantId, 'sahip@nova.local', passwordHash, 'Nova Sahibi'],
    );

    const memberHash = await bcrypt.hash('nova-calisan-2026', 10);
    await dataSource.query(
      `
        INSERT INTO users (tenant_id, email, password_hash, full_name, role)
        VALUES ($1, $2, $3, $4, 'member')
        ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = EXCLUDED.password_hash
      `,
      [tenantId, 'calisan@nova.local', memberHash, 'Nova Calisani'],
    );

    // Prototipteki demo urunlerle ayni kart seti (stocks.js / products.js)
    const demoProducts: Array<[string, string, string | null, string | null, string, string]> = [
      ['ILC-001', 'Ates dusurucu surup', '8690001000101', 'Ilac', 'sise', 'optional'],
      ['VET-114', 'Kedi vitamin damlasi', '8690001000114', 'Veteriner', 'sise', 'optional'],
      ['SRF-022', 'Eldiven kutusu', '8690001000022', 'Sarf', 'kutu', 'none'],
      ['SRF-104', 'Serum seti', '8690001000104', 'Sarf', 'adet', 'required'],
    ];

    for (const [code, name, barcode, category, unit, rfidPolicy] of demoProducts) {
      await dataSource.query(
        `
          INSERT INTO products (tenant_id, product_code, name, barcode, category, unit, rfid_policy)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT (tenant_id, product_code) DO UPDATE SET name = EXCLUDED.name
        `,
        [tenantId, code, name, barcode, category, unit, rfidPolicy],
      );
    }

    console.log(
      'Seed tamam: tenant=nova, sahip@nova.local (owner), calisan@nova.local (member), 4 urun',
    );
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
