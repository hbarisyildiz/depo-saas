import { Injectable, NotFoundException } from '@nestjs/common';
import { TenantDbService } from '../database/tenant-db.service';
import { Movement } from '../movements/movement.entity';
import { ListStockSummaryDto } from './dto/list-stock-summary.dto';

const DEFAULT_LIMIT = 20;

interface StockSummaryRawRow {
  product_id: string;
  product_name: string;
  product_code: string;
  barcode: string | null;
  category: string | null;
  unit: string;
  rfid_policy: string;
  quantity: number;
  area_label: string | null;
  last_movement_at: Date | null;
  last_inbound_at: Date | null;
  last_outbound_at: Date | null;
}

/**
 * GET /inventory/stock-summary (STOCK-SUMMARY-CONTRACT.md).
 *
 * RFID dilimi (Faz 3) gelene kadar:
 * - rfidSummary tum stogu manual sayar (taggedQuantity=0, mode='manual')
 * - rfid=tagged|mixed filtreleri bos sonuc dondurur
 * - areaLabel, location_label tasiyan en guncel hareketten turetilir
 * Bu kisitlar bilinclidir; tag_states geldiginde yalnizca bu servis genisler.
 */
@Injectable()
export class StockSummaryService {
  constructor(private readonly tenantDb: TenantDbService) {}

  async list(tenantId: string, query: ListStockSummaryDto) {
    const limit = query.limit ?? DEFAULT_LIMIT;
    const offset = query.offset ?? 0;
    const status = query.status ?? 'all';
    const rfid = query.rfid ?? 'all';

    if (rfid === 'tagged' || rfid === 'mixed') {
      return { items: [], page: { limit, offset, hasMore: false, total: 0 } };
    }

    return this.tenantDb.run(tenantId, async (manager) => {
      const params: unknown[] = [];
      const where: string[] = [`p.status = 'active'`];

      if (query.search) {
        params.push(`%${query.search}%`);
        where.push(
          `(p.name ILIKE $${params.length} OR p.product_code ILIKE $${params.length} OR p.barcode ILIKE $${params.length})`,
        );
      }

      if (status === 'active') {
        where.push(`COALESCE(i.quantity, 0) > 0`);
      } else if (status === 'attention') {
        where.push(`COALESCE(i.quantity, 0) = 0`);
      }

      if (query.location && query.location !== 'all') {
        params.push(`%${query.location}%`);
        where.push(`lm.area_label ILIKE $${params.length}`);
      }

      const fromClause = `
        FROM products p
        LEFT JOIN inventory i ON i.product_id = p.id
        LEFT JOIN LATERAL (
          SELECT m.occurred_at AS last_movement_at,
                 (
                   SELECT m2.location_label FROM movements m2
                   WHERE m2.product_id = p.id AND m2.location_label IS NOT NULL
                   ORDER BY m2.occurred_at DESC LIMIT 1
                 ) AS area_label
          FROM movements m
          WHERE m.product_id = p.id
          ORDER BY m.occurred_at DESC LIMIT 1
        ) lm ON true
        LEFT JOIN LATERAL (
          SELECT m.occurred_at AS last_inbound_at FROM movements m
          WHERE m.product_id = p.id AND m.type = 'in'
          ORDER BY m.occurred_at DESC LIMIT 1
        ) li ON true
        LEFT JOIN LATERAL (
          SELECT m.occurred_at AS last_outbound_at FROM movements m
          WHERE m.product_id = p.id AND m.type = 'out'
          ORDER BY m.occurred_at DESC LIMIT 1
        ) lo ON true
        WHERE ${where.join(' AND ')}
      `;

      const countRows: Array<{ total: string }> = await manager.query(
        `SELECT count(*) AS total ${fromClause}`,
        params,
      );
      const total = Number(countRows[0].total);

      params.push(limit, offset);
      const rows: StockSummaryRawRow[] = await manager.query(
        `
          SELECT p.id AS product_id, p.name AS product_name, p.product_code,
                 p.barcode, p.category, p.unit, p.rfid_policy,
                 COALESCE(i.quantity, 0)::int AS quantity,
                 lm.area_label, lm.last_movement_at,
                 li.last_inbound_at, lo.last_outbound_at
          ${fromClause}
          ORDER BY p.name ASC
          LIMIT $${params.length - 1} OFFSET $${params.length}
        `,
        params,
      );

      return {
        items: rows.map((row) => this.mapRow(row)),
        page: { limit, offset, hasMore: offset + rows.length < total, total },
      };
    });
  }

  async detail(tenantId: string, productId: string) {
    return this.tenantDb.run(tenantId, async (manager) => {
      const rows: StockSummaryRawRow[] = await manager.query(
        `
          SELECT p.id AS product_id, p.name AS product_name, p.product_code,
                 p.barcode, p.category, p.unit, p.rfid_policy,
                 COALESCE(i.quantity, 0)::int AS quantity,
                 lm.area_label, lm.last_movement_at,
                 li.last_inbound_at, lo.last_outbound_at
          FROM products p
          LEFT JOIN inventory i ON i.product_id = p.id
          LEFT JOIN LATERAL (
            SELECT m.occurred_at AS last_movement_at,
                   (
                     SELECT m2.location_label FROM movements m2
                     WHERE m2.product_id = p.id AND m2.location_label IS NOT NULL
                     ORDER BY m2.occurred_at DESC LIMIT 1
                   ) AS area_label
            FROM movements m
            WHERE m.product_id = p.id
            ORDER BY m.occurred_at DESC LIMIT 1
          ) lm ON true
          LEFT JOIN LATERAL (
            SELECT m.occurred_at AS last_inbound_at FROM movements m
            WHERE m.product_id = p.id AND m.type = 'in'
            ORDER BY m.occurred_at DESC LIMIT 1
          ) li ON true
          LEFT JOIN LATERAL (
            SELECT m.occurred_at AS last_outbound_at FROM movements m
            WHERE m.product_id = p.id AND m.type = 'out'
            ORDER BY m.occurred_at DESC LIMIT 1
          ) lo ON true
          WHERE p.status = 'active' AND p.id = $1
        `,
        [productId],
      );

      if (!rows.length) {
        throw new NotFoundException('Urun bulunamadi.');
      }

      const firstRows: Array<{ first_movement_at: Date | null }> =
        await manager.query(
          `SELECT min(occurred_at) AS first_movement_at FROM movements WHERE product_id = $1`,
          [productId],
        );

      const recentMovements = await manager
        .getRepository(Movement)
        .createQueryBuilder('movement')
        .where('movement.product_id = :productId', { productId })
        .orderBy('movement.occurred_at', 'DESC')
        .take(10)
        .getMany();

      return {
        ...this.mapRow(rows[0]),
        firstMovementAt: firstRows[0].first_movement_at,
        recentMovements: recentMovements.map((movement) => ({
          id: movement.id,
          type: movement.type,
          quantity: movement.quantity,
          quantityChange: movement.quantityChange,
          locationLabel: movement.locationLabel,
          note: movement.note,
          occurredAt: movement.occurredAt,
        })),
      };
    });
  }

  private mapRow(row: StockSummaryRawRow) {
    const quantity = Number(row.quantity);
    const attention =
      quantity === 0
        ? { level: 'review', label: 'Stokta yok' }
        : { level: 'normal', label: 'Guncel' };

    return {
      productId: row.product_id,
      productName: row.product_name,
      productCode: row.product_code,
      barcode: row.barcode,
      category: row.category,
      unit: row.unit,
      quantity,
      status: 'active',
      rfidPolicy: row.rfid_policy,
      rfidSummary: {
        taggedQuantity: 0,
        manualQuantity: quantity,
        mode: 'manual',
      },
      traceSummary: {
        areaLabel: row.area_label,
        lastMovementAt: row.last_movement_at,
        lastInboundAt: row.last_inbound_at,
        lastOutboundAt: row.last_outbound_at,
      },
      attention,
    };
  }
}
