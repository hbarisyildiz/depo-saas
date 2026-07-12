import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

export type ProductRfidPolicy = 'none' | 'optional' | 'required';
export type ProductStatus = 'active' | 'archived';

@Entity('products')
@Unique(['tenantId', 'productCode'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_products_tenant')
  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ name: 'product_code', type: 'text' })
  productCode: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', nullable: true })
  barcode: string | null;

  @Column({ type: 'text', nullable: true })
  category: string | null;

  @Column({ type: 'text', default: 'adet' })
  unit: string;

  @Column({ name: 'rfid_policy', type: 'text', default: 'optional' })
  rfidPolicy: ProductRfidPolicy;

  @Column({ type: 'text', default: 'active' })
  status: ProductStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
