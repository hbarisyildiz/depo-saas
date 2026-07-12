import { Injectable } from '@nestjs/common';
import { TenantDbService } from '../database/tenant-db.service';

/**
 * GET /customer/dashboard-summary (DASHBOARD-SUMMARY-CONTRACT.md).
 * Ilk-bakis ozeti; kural motoru yok, tek dikkat sinyali sifir stok.
 */
@Injectable()
export class DashboardSummaryService {
  constructor(private readonly tenantDb: TenantDbService) {}

  async summary(tenantId: string) {
    return this.tenantDb.run(tenantId, async (manager) => {
      const totals: Array<{
        total_products: string;
        total_stock: string;
        zero_stock_count: string;
      }> = await manager.query(`
        SELECT
          count(*) AS total_products,
          COALESCE(sum(i.quantity), 0) AS total_stock,
          count(*) FILTER (WHERE COALESCE(i.quantity, 0) = 0) AS zero_stock_count
        FROM products p
        LEFT JOIN inventory i ON i.product_id = p.id
        WHERE p.status = 'active'
      `);

      const today: Array<{ in_count: string; out_count: string }> =
        await manager.query(`
          SELECT
            count(*) FILTER (WHERE type = 'in') AS in_count,
            count(*) FILTER (WHERE type = 'out') AS out_count
          FROM movements
          WHERE occurred_at >= date_trunc('day', now())
        `);

      const lastRows: Array<{
        occurred_at: Date;
        type: string;
        product_name: string;
        location_label: string | null;
      }> = await manager.query(`
        SELECT m.occurred_at, m.type, p.name AS product_name, m.location_label
        FROM movements m
        JOIN products p ON p.id = m.product_id
        ORDER BY m.occurred_at DESC
        LIMIT 1
      `);

      const totalStock = Number(totals[0].total_stock);

      return {
        totalProducts: Number(totals[0].total_products),
        totalStock,
        rfidSummary: { taggedQuantity: 0, manualQuantity: totalStock },
        attention: { zeroStockCount: Number(totals[0].zero_stock_count) },
        today: {
          inCount: Number(today[0].in_count),
          outCount: Number(today[0].out_count),
        },
        lastMovement: lastRows.length
          ? {
              occurredAt: lastRows[0].occurred_at,
              type: lastRows[0].type,
              productName: lastRows[0].product_name,
              locationLabel: lastRows[0].location_label,
            }
          : null,
      };
    });
  }
}
