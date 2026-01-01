import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm'
import { BuddhistTerm } from './BuddhistTerm'

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 50, unique: true })
  name: string

  @Column({ type: 'text', nullable: true })
  description: string

  @Column({ length: 36, nullable: true })
  parentId: string

  @Column({ type: 'int', default: 0 })
  sortOrder: number

  @CreateDateColumn()
  createdAt: Date

  @OneToMany(() => BuddhistTerm, term => term.category)
  terms: BuddhistTerm[]
}