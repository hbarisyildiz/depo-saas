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

    console.log('Seed tamam: tenant=nova, kullanici=sahip@nova.local');
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
