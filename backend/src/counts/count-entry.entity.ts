import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('count_entries')
@Unique(['sessionId', 'productId'])
export class CountEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_count_entries_tenant_session')
  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ name: 'session_id', type: 'uuid' })
  sessionId: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'counted_quantity', type: 'integer' })
  countedQuantity: number;

  @Column({ name: 'expected_quantity', type: 'integer', default: 0 })
  expectedQuantity: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
