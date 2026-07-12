import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type TenantPlan = 'basic' | 'pro';
export type TenantStatus = 'active' | 'suspended' | 'archived';

export interface TenantEntitlements {
  maxUsers?: number;
  maxLocations?: number;
  rfidEnabled?: boolean;
}

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  slug: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', default: 'basic' })
  plan: TenantPlan;

  @Column({ type: 'text', default: 'active' })
  status: TenantStatus;

  @Column({ type: 'jsonb', default: () => `'{}'::jsonb` })
  entitlements: TenantEntitlements;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
