import 'dotenv/config';
import { DataSource } from 'typeorm';

// TypeORM CLI icin migration data source.
// Migration'lar depo_admin ile kosulur; runtime baglantisi (DATABASE_URL) ayridir.
const adminUrl = process.env.DATABASE_ADMIN_URL;

if (!adminUrl) {
  throw new Error('DATABASE_ADMIN_URL tanimli degil; migration kosulamaz.');
}

export default new DataSource({
  type: 'postgres',
  url: adminUrl,
  entities: ['src/**/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: ['error', 'migration'],
});
