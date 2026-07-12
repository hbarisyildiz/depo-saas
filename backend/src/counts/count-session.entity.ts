import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type CountSessionStatus = 'open' | 'completed' | 'cancelled';

@Entity('count_sessions')
export class CountSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_count_sessions_tenant_started')
  @Column({ name: 'tenant_id', type: 'uuid' })
  tenantId: string;

  @Column({ type: 'text', default: 'open' })
  status: CountSessionStatus;

  @Column({ name: 'location_label', type: 'text', nullable: true })
  locationLabel: string | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'started_at', type: 'timestamptz', default: () => 'now()' })
  startedAt: Date;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt: Date | null;

  @Column({ name: 'created_by_user_id', type: 'uuid' })
  createdByUserId: string;
}
