import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm'

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 36 })
  userId: string

  @Column({ length: 50 })
  action: string

  @Column({ length: 50 })
  resourceType: string

  @Column({ length: 36 })
  resourceId: string

  @Column({ type: 'json', nullable: true })
  changes: any

  @Column({ length: 45, nullable: true })
  ipAddress: string

  @Column({ type: 'text', nullable: true })
  userAgent: string

  @CreateDateColumn()
  createdAt: Date
}