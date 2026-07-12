import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EntityManager, ILike } from 'typeorm';
import { TenantDbService } from '../database/tenant-db.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './product.entity';

const DEFAULT_LIMIT = 20;

export interface ProductListResult {
  items: Product[];
  page: { limit: number; offset: number; hasMore: boolean; total: number };
}

@Injectable()
export class ProductsService {
  constructor(private readonly tenantDb: TenantDbService) {}

  async list(
    tenantId: string,
    query: ListProductsDto,
  ): Promise<ProductListResult> {
    const limit = query.limit ?? DEFAULT_LIMIT;
    const offset = query.offset ?? 0;
    const status = query.status ?? 'active';

    return this.tenantDb.run(tenantId, async (manager) => {
      const repository = manager.getRepository(Product);
      const builder = repository
        .createQueryBuilder('product')
        .orderBy('product.name', 'ASC')
        .take(limit)
        .skip(offset);

      if (status !== 'all') {
        builder.andWhere('product.status = :status', { status });
      }

      if (query.search) {
        builder.andWhere(
          '(product.name ILIKE :search OR product.product_code ILIKE :search OR product.barcode ILIKE :search)',
          { search: `%${query.search}%` },
        );
      }

      const [items, total] = await builder.getManyAndCount();

      return {
        items,
        page: { limit, offset, hasMore: offset + items.length < total, total },
      };
    });
  }

  async findOne(tenantId: string, id: string): Promise<Product> {
    const product = await this.tenantDb.run(tenantId, (manager) =>
      manager.getRepository(Product).findOne({ where: { id } }),
    );

    if (!product) {
      throw new NotFoundException('Urun bulunamadi.');
    }

    return product;
  }

  async create(tenantId: string, dto: CreateProductDto): Promise<Product> {
    return this.tenantDb.run(tenantId, async (manager) => {
      await this.assertProductCodeFree(manager, dto.productCode);

      const repository = manager.getRepository(Product);
      const product = repository.create({
        tenantId,
        productCode: dto.productCode.trim(),
        name: dto.name.trim(),
        barcode: dto.barcode ?? null,
        category: dto.category ?? null,
        unit: dto.unit.trim(),
        rfidPolicy: dto.rfidPolicy ?? 'optional',
      });

      return repository.save(product);
    });
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateProductDto,
  ): Promise<Product> {
    return this.tenantDb.run(tenantId, async (manager) => {
      const repository = manager.getRepository(Product);
      const product = await repository.findOne({ where: { id } });

      if (!product) {
        throw new NotFoundException('Urun bulunamadi.');
      }

      if (dto.productCode && dto.productCode.trim() !== product.productCode) {
        await this.assertProductCodeFree(manager, dto.productCode);
        product.productCode = dto.productCode.trim();
      }

      if (dto.name !== undefined) product.name = dto.name.trim();
      if (dto.barcode !== undefined) product.barcode = dto.barcode;
      if (dto.category !== undefined) product.category = dto.category;
      if (dto.unit !== undefined) product.unit = dto.unit.trim();
      if (dto.rfidPolicy !== undefined) product.rfidPolicy = dto.rfidPolicy;
      if (dto.status !== undefined) product.status = dto.status;

      return repository.save(product);
    });
  }

  private async assertProductCodeFree(
    manager: EntityManager,
    productCode: string,
  ) {
    const existing = await manager.getRepository(Product).findOne({
      where: { productCode: ILike(productCode.trim()) },
    });

    if (existing) {
      throw new ConflictException('Bu urun kodu zaten kullaniliyor.');
    }
  }
}
