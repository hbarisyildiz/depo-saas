import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Hareket-temelli stok modeli (MOVEMENTS-CONTRACT.md, ROADMAP K6).
 * movements: append-only (UPDATE/DELETE grant'i yok) — ayni zamanda is-olayi audit'i.
 * inventory: turetilmis mevcut adet; quantity >= 0 DB seviyesinde garanti.
 */
export class CreateMovementsInventory1752300002000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE movements (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        product_id uuid NOT NULL REFERENCES products(id),
        type text NOT NULL CHECK (type IN ('in', 'out')),
        quantity integer NOT NULL CHECK (quantity > 0),
        quantity_change integer NOT NULL CHECK (
          (type = 'in' AND quantity_change = quantity) OR
          (type = 'out' AND quantity_change = -quantity)
        ),
        location_label text,
        note text,
        occurred_at timestamptz NOT NULL DEFAULT now(),
        created_by_user_id uuid NOT NULL REFERENCES users(id),
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(
      `CREATE INDEX idx_movements_tenant_occurred ON movements (tenant_id, occurred_at DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_movements_tenant_product_occurred ON movements (tenant_id, product_id, occurred_at DESC)`,
    );

    await queryRunner.query(`
      CREATE TABLE inventory (
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        product_id uuid NOT NULL REFERENCES products(id),
        quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (tenant_id, product_id)
      )
    `);

    for (const table of ['movements', 'inventory']) {
      await queryRunner.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await queryRunner.query(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await queryRunner.query(`
        CREATE POLICY ${table}_tenant_isolation ON ${table}
          USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
          WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)
      `);
    }

    // Append-only: movements icin UPDATE/DELETE bilincli olarak verilmiyor.
    await queryRunner.query(`GRANT SELECT, INSERT ON movements TO depo_app`);
    await queryRunner.query(
      `GRANT SELECT, INSERT, UPDATE ON inventory TO depo_app`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS inventory`);
    await queryRunner.query(`DROP TABLE IF EXISTS movements`);
  }
}
