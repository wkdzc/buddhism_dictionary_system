import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm'

@Entity('files')
export class File {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 255 })
  filename: string

  @Column({ length: 255 })
  originalName: string

  @Column({ length: 100 })
  mimeType: string

  @Column({ type: 'bigint' })
  size: number

  @Column({ length: 500 })
  path: string

  @Column({ length: 36 })
  uploadedBy: string

  @CreateDateColumn()
  uploadedAt: Date
}