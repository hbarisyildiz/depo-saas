import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { TenantDbService } from '../database/tenant-db.service';
import { MovementsService } from '../movements/movements.service';
import { InventoryItem } from '../movements/inventory.entity';
import { Product } from '../products/product.entity';
import { CountEntry } from './count-entry.entity';
import { CountSession } from './count-session.entity';

const DEFAULT_LIMIT = 20;

@Injectable()
export class CountsService {
  constructor(
    private readonly tenantDb: TenantDbService,
    private readonly movementsService: MovementsService,
  ) {}

  async start(
    tenantId: string,
    userId: string,
    dto: { locationLabel?: string; note?: string },
  ) {
    return this.tenantDb.run(tenantId, (manager) => {
      const repository = manager.getRepository(CountSession);
      return repository.save(
        repository.create({
          tenantId,
          locationLabel: dto.locationLabel ?? null,
          note: dto.note ?? null,
          createdByUserId: userId,
        }),
      );
    });
  }

  async list(
    tenantId: string,
    query: { status?: string; limit?: number; offset?: number },
  ) {
    const limit = query.limit ?? DEFAULT_LIMIT;
    const offset = query.offset ?? 0;

    return this.tenantDb.run(tenantId, async (manager) => {
      const builder = manager
        .getRepository(CountSession)
        .createQueryBuilder('session')
        .orderBy('session.started_at', 'DESC')
        .take(limit)
        .skip(offset);

      if (query.status && query.status !== 'all') {
        builder.andWhere('session.status = :status', { status: query.status });
      }

      const [items, total] = await builder.getManyAndCount();
      return {
        items,
        page: { limit, offset, hasMore: offset + items.length < total, total },
      };
    });
  }

  async detail(tenantId: string, sessionId: string) {
    return this.tenantDb.run(tenantId, async (manager) => {
      const session = await this.getSession(manager, sessionId);
      const entries: Array<{
        id: string;
        product_id: string;
        counted_quantity: number;
        expected_quantity: number;
        product_name: string;
        product_code: string;
        current_quantity: number;
      }> = await manager.query(
        `
          SELECT e.id, e.product_id, e.counted_quantity, e.expected_quantity,
                 p.name AS product_name, p.product_code,
                 COALESCE(i.quantity, 0)::int AS current_quantity
          FROM count_entries e
          JOIN products p ON p.id = e.product_id
          LEFT JOIN inventory i ON i.product_id = e.product_id
          WHERE e.session_id = $1
          ORDER BY e.updated_at DESC
        `,
        [sessionId],
      );

      let matched = 0;
      let missing = 0;
      let unexpected = 0;
      const mappedEntries = entries.map((entry) => {
        const delta = entry.counted_quantity - entry.current_quantity;
        let status: 'matched' | 'missing' | 'unexpected';
        if (delta === 0) {
          status = 'matched';
          matched += 1;
        } else if (entry.current_quantity === 0 && entry.counted_quantity > 0) {
          status = 'unexpected';
          unexpected += 1;
        } else {
          status = 'missing';
          missing += 1;
        }
        return {
          id: entry.id,
          productId: entry.product_id,
          productName: entry.product_name,
          productCode: entry.product_code,
          countedQuantity: entry.counted_quantity,
          expectedQuantity: entry.expected_quantity,
          currentQuantity: entry.current_quantity,
          delta,
          status,
        };
      });

      return {
        session,
        entries: mappedEntries,
        summary: { counted: entries.length, matched, missing, unexpected },
      };
    });
  }

  async upsertEntry(
    tenantId: string,
    sessionId: string,
    dto: { productId: string; countedQuantity: number },
  ) {
    if (!Number.isInteger(dto.countedQuantity) || dto.countedQuantity < 0) {
      throw new BadRequestException(
        'countedQuantity 0 veya pozitif tam sayi olmali.',
      );
    }

    return this.tenantDb.run(tenantId, async (manager) => {
      const session = await this.getSession(manager, sessionId);
      if (session.status !== 'open') {
        throw new ConflictException('Yalnizca acik oturuma sayim girilebilir.');
      }

      const product = await manager
        .getRepository(Product)
        .findOne({ where: { id: dto.productId } });
      if (!product) throw new NotFoundException('Urun bulunamadi.');
      if (product.status !== 'active') {
        throw new ConflictException('Arsivlenmis urun sayilamaz.');
      }

      const inventory = await manager
        .getRepository(InventoryItem)
        .findOne({ where: { productId: dto.productId } });

      await manager.query(
        `
          INSERT INTO count_entries (tenant_id, session_id, product_id, counted_quantity, expected_quantity)
          VALUES (current_setting('app.tenant_id')::uuid, $1, $2, $3, $4)
          ON CONFLICT (session_id, product_id) DO UPDATE
            SET counted_quantity = EXCLUDED.counted_quantity, updated_at = now()
        `,
        [
          sessionId,
          dto.productId,
          dto.countedQuantity,
          inventory ? inventory.quantity : 0,
        ],
      );

      return manager
        .getRepository(CountEntry)
        .findOne({ where: { sessionId, productId: dto.productId } });
    });
  }

  async complete(tenantId: string, userId: string, sessionId: string) {
    return this.tenantDb.run(tenantId, async (manager) => {
      const session = await this.getSession(manager, sessionId);
      if (session.status !== 'open') {
        throw new ConflictException('Yalnizca acik oturum tamamlanabilir.');
      }

      const entries = await manager
        .getRepository(CountEntry)
        .find({ where: { sessionId } });

      const shortId = sessionId.slice(0, 8);
      const applied: Array<{
        productId: string;
        countedQuantity: number;
        previousQuantity: number;
        delta: number;
      }> = [];

      for (const entry of entries) {
        const inventory = await manager
          .getRepository(InventoryItem)
          .findOne({ where: { productId: entry.productId } });
        const currentQuantity = inventory ? inventory.quantity : 0;
        const delta = entry.countedQuantity - currentQuantity;

        if (delta !== 0) {
          await this.movementsService.applyWithinTransaction(
            manager,
            tenantId,
            userId,
            {
              productId: entry.productId,
              type: delta > 0 ? 'in' : 'out',
              quantity: Math.abs(delta),
              locationLabel: session.locationLabel ?? undefined,
              note: `Sayim duzeltmesi (sayim #${shortId})`,
            },
            new Date(),
          );
        }

        applied.push({
          productId: entry.productId,
          countedQuantity: entry.countedQuantity,
          previousQuantity: currentQuantity,
          delta,
        });
      }

      session.status = 'completed';
      session.completedAt = new Date();
      await manager.getRepository(CountSession).save(session);

      return { session, applied };
    });
  }

  async cancel(tenantId: string, sessionId: string) {
    return this.tenantDb.run(tenantId, async (manager) => {
      const session = await this.getSession(manager, sessionId);
      if (session.status !== 'open') {
        throw new ConflictException('Yalnizca acik oturum iptal edilebilir.');
      }
      session.status = 'cancelled';
      session.completedAt = new Date();
      return manager.getRepository(CountSession).save(session);
    });
  }

  private async getSession(manager: EntityManager, sessionId: string) {
    const session = await manager
      .getRepository(CountSession)
      .findOne({ where: { id: sessionId } });
    if (!session) throw new NotFoundException('Sayim oturumu bulunamadi.');
    return session;
  }
}
