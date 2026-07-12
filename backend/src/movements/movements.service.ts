import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TenantDbService } from '../database/tenant-db.service';
import { Product } from '../products/product.entity';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ListMovementsDto } from './dto/list-movements.dto';
import { InventoryItem } from './inventory.entity';
import { Movement } from './movement.entity';

const DEFAULT_LIMIT = 20;

@Injectable()
export class MovementsService {
  constructor(private readonly tenantDb: TenantDbService) {}

  async create(tenantId: string, userId: string, dto: CreateMovementDto) {
    const occurredAt = dto.occurredAt ? new Date(dto.occurredAt) : new Date();
    if (occurredAt.getTime() > Date.now() + 60_000) {
      throw new BadRequestException('Gelecek tarihli hareket kaydedilemez.');
    }

    return this.tenantDb.run(tenantId, (manager) =>
      this.applyWithinTransaction(manager, tenantId, userId, dto, occurredAt),
    );
  }

  /**
   * Hareket + atomik stok guncellemesini VERILEN transaction icinde uygular.
   * Sayim (count-sessions complete) gibi coklu-hareket akislari da bunu kullanir.
   */
  async applyWithinTransaction(
    manager: import('typeorm').EntityManager,
    tenantId: string,
    userId: string,
    dto: CreateMovementDto,
    occurredAt: Date,
  ) {
    {
      const product = await manager
        .getRepository(Product)
        .findOne({ where: { id: dto.productId } });

      if (!product) {
        throw new NotFoundException('Urun bulunamadi.');
      }
      if (product.status !== 'active') {
        throw new ConflictException('Arsivlenmis urune hareket yazilamaz.');
      }

      const quantityChange = dto.type === 'in' ? dto.quantity : -dto.quantity;

      // Atomik stok guncellemesi; WHERE kosullari negatif stoku yarista bile engeller.
      let updated: Array<{ quantity: number }>;
      if (dto.type === 'in') {
        updated = await manager.query(
          `
            INSERT INTO inventory (tenant_id, product_id, quantity)
            VALUES (current_setting('app.tenant_id')::uuid, $1, $2)
            ON CONFLICT (tenant_id, product_id) DO UPDATE
              SET quantity = inventory.quantity + $2, updated_at = now()
            RETURNING quantity
          `,
          [dto.productId, dto.quantity],
        );
      } else {
        // Stok kaydi yoksa veya yetersizse hicbir satir donmez -> 409.
        // Not: TypeORM pg'de UPDATE icin [satirlar, etkilenen] cifti dondurur.
        const raw: [Array<{ quantity: number }>, number] = await manager.query(
          `
            UPDATE inventory
            SET quantity = quantity - $2, updated_at = now()
            WHERE product_id = $1 AND quantity >= $2
            RETURNING quantity
          `,
          [dto.productId, dto.quantity],
        );
        updated = raw[0];
      }

      if (!updated.length) {
        const current = await manager
          .getRepository(InventoryItem)
          .findOne({ where: { productId: dto.productId } });
        throw new ConflictException(
          `Yetersiz stok: mevcut adet ${current ? current.quantity : 0}.`,
        );
      }

      const movementRepository = manager.getRepository(Movement);
      const movement = await movementRepository.save(
        movementRepository.create({
          tenantId,
          productId: dto.productId,
          type: dto.type,
          quantity: dto.quantity,
          quantityChange,
          locationLabel: dto.locationLabel ?? null,
          note: dto.note ?? null,
          occurredAt,
          createdByUserId: userId,
        }),
      );

      return {
        movement,
        inventory: { productId: dto.productId, quantity: updated[0].quantity },
      };
    }
  }

  async list(tenantId: string, query: ListMovementsDto) {
    const limit = query.limit ?? DEFAULT_LIMIT;
    const offset = query.offset ?? 0;
    const type = query.type ?? 'all';

    return this.tenantDb.run(tenantId, async (manager) => {
      const builder = manager
        .getRepository(Movement)
        .createQueryBuilder('movement')
        .orderBy('movement.occurred_at', 'DESC')
        .addOrderBy('movement.created_at', 'DESC')
        .take(limit)
        .skip(offset);

      if (query.productId) {
        builder.andWhere('movement.product_id = :productId', {
          productId: query.productId,
        });
      }

      if (type !== 'all') {
        builder.andWhere('movement.type = :type', { type });
      }

      const [items, total] = await builder.getManyAndCount();

      return {
        items,
        page: { limit, offset, hasMore: offset + items.length < total, total },
      };
    });
  }
}
