import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm'
import { User } from './User'
import { BuddhistTerm } from './BuddhistTerm'

@Entity('suggestions')
export class Suggestion {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ 
    type: 'enum', 
    enum: ['new', 'correction'] 
  })
  type: 'new' | 'correction'

  @Column({ length: 36, nullable: true })
  termId: string

  @ManyToOne(() => BuddhistTerm)
  @JoinColumn({ name: 'termId' })
  term: BuddhistTerm

  @Column({ type: 'json' })
  termData: any // BuddhistTerm data

  @Column({ type: 'text', nullable: true })
  reason: string

  @Column({ 
    type: 'enum', 
    enum: ['pending', 'approved', 'rejected', 'merged'],
    default: 'pending'
  })
  status: 'pending' | 'approved' | 'rejected' | 'merged'

  @Column({ length: 36 })
  submittedBy: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'submittedBy' })
  submitter: User

  @Column({ length: 36, nullable: true })
  reviewedBy: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewedBy' })
  reviewer: User

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt: Date

  @Column({ type: 'text', nullable: true })
  reviewNotes: string

  @CreateDateColumn()
  createdAt: Date
}