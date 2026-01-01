import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm'
import { User } from './User'
import { Category } from './Category'
import { Suggestion } from './Suggestion'

@Entity('buddhist_terms')
@Index(['term', 'chineseMeaning', 'englishMeaning'], { fulltext: true })
export class BuddhistTerm {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 100 })
  term: string

  @Column({ length: 36 })
  categoryId: string

  @ManyToOne(() => Category)
  @JoinColumn({ name: 'categoryId' })
  category: Category

  @Column({ length: 200, nullable: true })
  pinyin: string

  @Column({ length: 200, nullable: true })
  sanskrit: string

  @Column({ length: 200, nullable: true })
  pali: string

  @Column({ length: 200, nullable: true })
  tibetan: string

  @Column({ type: 'text' })
  chineseMeaning: string

  @Column({ type: 'text', nullable: true })
  englishMeaning: string

  @Column({ type: 'text', nullable: true })
  tibetanMeaning: string

  @Column({ length: 500, nullable: true })
  source: string

  @Column({ type: 'simple-json', nullable: true })
  references: string[]

  @Column({ type: 'text', nullable: true })
  academicNotes: string

  @Column({ type: 'simple-json', nullable: true })
  images: string[]

  @Column({ type: 'simple-json', nullable: true })
  audio: string[]

  @Column({ type: 'int', nullable: true })
  strokeCount: number

  @Column({ 
    type: 'simple-enum', 
    enum: ['active', 'inactive'], 
    default: 'active' 
  })
  status: 'active' | 'inactive'

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @Column({ length: 36 })
  createdBy: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User

  @Column({ length: 36 })
  updatedBy: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updater: User

  @OneToMany(() => Suggestion, suggestion => suggestion.term)
  suggestions: Suggestion[]
}