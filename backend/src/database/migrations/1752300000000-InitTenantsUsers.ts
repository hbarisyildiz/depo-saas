import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ilk sema dilimi: tenants + users.
 *
 * Kurallar (ROADMAP K2/K6):
 * - her tenant-scoped tabloda tenant_id
 * - ENABLE + FORCE ROW LEVEL SECURITY (tablo sahibi bile atlatamaz)
 * - depo_app rolune tablo bazli acik grant; genis default privilege verilmez
 * - tenants tablosu platform verisidir: RLS yok, depo_app yalnizca SELECT alir
 *   (login'de slug -> tenant cozumu icin gereklidir; yazma islemi platform yuzeyinde)
 */
export class InitTenantsUsers1752300000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE tenants (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slug text NOT NULL UNIQUE,
        name text NOT NULL,
        plan text NOT NULL DEFAULT 'basic',
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
        entitlements jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        email text NOT NULL,
        password_hash text NOT NULL,
        full_name text NOT NULL DEFAULT '',
        role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, email)
      )
    `);

    await queryRunner.query(
      `CREATE INDEX idx_users_tenant ON users (tenant_id)`,
    );

    await queryRunner.query(`ALTER TABLE users ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE users FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`
      CREATE POLICY users_tenant_isolation ON users
        USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
        WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)
    `);

    await queryRunner.query(`GRANT SELECT ON tenants TO depo_app`);
    await queryRunner.query(
      `GRANT SELECT, INSERT, UPDATE ON users TO depo_app`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
    await queryRunner.query(`DROP TABLE IF EXISTS tenants`);
  }
}
