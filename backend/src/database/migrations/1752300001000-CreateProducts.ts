import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Products master data (PRODUCTS-CONTRACT.md).
 * users tablosuyla ayni RLS deseni: FORCE + tenant policy + tablo bazli grant.
 * DELETE grant'i bilincli olarak verilmez; kaldirma status=archived iledir.
 */
export class CreateProducts1752300001000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE products (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        product_code text NOT NULL,
        name text NOT NULL,
        barcode text,
        category text,
        unit text NOT NULL DEFAULT 'adet',
        rfid_policy text NOT NULL DEFAULT 'optional' CHECK (rfid_policy IN ('none', 'optional', 'required')),
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, product_code)
      )
    `);

    await queryRunner.query(
      `CREATE INDEX idx_products_tenant ON products (tenant_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX idx_products_tenant_status ON products (tenant_id, status)`,
    );

    await queryRunner.query(`ALTER TABLE products ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE products FORCE ROW LEVEL SECURITY`);
    await queryRunner.query(`
      CREATE POLICY products_tenant_isolation ON products
        USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
        WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)
    `);

    await queryRunner.query(
      `GRANT SELECT, INSERT, UPDATE ON products TO depo_app`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS products`);
  }
}
