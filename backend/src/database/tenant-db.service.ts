import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

/**
 * Tenant-scoped sorgu yardimcisi.
 *
 * Her cagri kendi transaction'inda kosar ve `SET LOCAL` semantigiyle
 * `app.tenant_id` degerini set eder; RLS politikalari bu degeri okur.
 * Transaction bitince deger otomatik dusar, baglanti havuzuna sizmaz.
 *
 * Kural: tenant verisine dokunan HER sorgu bu yardimci uzerinden gitmeli.
 */
@Injectable()
export class TenantDbService {
  constructor(private readonly dataSource: DataSource) {}

  async run<T>(
    tenantId: string,
    work: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    if (!tenantId) {
      throw new Error('TenantDbService.run tenantId olmadan cagrilamaz.');
    }

    return this.dataSource.transaction(async (manager) => {
      await manager.query(`SELECT set_config('app.tenant_id', $1, true)`, [
        tenantId,
      ]);
      return work(manager);
    });
  }
}
