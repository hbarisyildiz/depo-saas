import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Hizli sayim oturumlari (COUNT-CONTRACT.md).
 * Duzeltmeler ayri tablo degildir; complete aninda movements defterine yazilir.
 */
export class CreateCountSessions1752300003000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE count_sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'completed', 'cancelled')),
        location_label text,
        note text,
        started_at timestamptz NOT NULL DEFAULT now(),
        completed_at timestamptz,
        created_by_user_id uuid NOT NULL REFERENCES users(id)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX idx_count_sessions_tenant_started ON count_sessions (tenant_id, started_at DESC)`,
    );

    await queryRunner.query(`
      CREATE TABLE count_entries (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id),
        session_id uuid NOT NULL REFERENCES count_sessions(id),
        product_id uuid NOT NULL REFERENCES products(id),
        counted_quantity integer NOT NULL CHECK (counted_quantity >= 0),
        expected_quantity integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (session_id, product_id)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX idx_count_entries_tenant_session ON count_entries (tenant_id, session_id)`,
    );

    for (const table of ['count_sessions', 'count_entries']) {
      await queryRunner.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await queryRunner.query(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await queryRunner.query(`
        CREATE POLICY ${table}_tenant_isolation ON ${table}
          USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
          WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)
      `);
      await queryRunner.query(
        `GRANT SELECT, INSERT, UPDATE ON ${table} TO depo_app`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS count_entries`);
    await queryRunner.query(`DROP TABLE IF EXISTS count_sessions`);
  }
}
