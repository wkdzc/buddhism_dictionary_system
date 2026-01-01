import { AppDataSource } from '../config/database'
import { BuddhistTerm } from '../entities/BuddhistTerm'
import { Category } from '../entities/Category'
import { User } from '../entities/User'
import { Like, FindOptionsWhere, MoreThanOrEqual, LessThanOrEqual, Between } from 'typeorm'

export class TermService {
  private termRepository = AppDataSource.getRepository(BuddhistTerm)
  private categoryRepository = AppDataSource.getRepository(Category)
  private userRepository = AppDataSource.getRepository(User)

  async getTerms(page: number, limit: number, filters?: any) {
    const skip = (page - 1) * limit
    const where: FindOptionsWhere<BuddhistTerm> = { status: 'active' }

    if (filters?.categoryId) {
      where.categoryId = filters.categoryId
    }

    if (filters?.language) {
      switch (filters.language) {
        case 'chinese':
          where.chineseMeaning = Like(`%${filters.keyword || ''}%`)
          break
        case 'english':
          where.englishMeaning = Like(`%${filters.keyword || ''}%`)
          break
        case 'tibetan':
          where.tibetanMeaning = Like(`%${filters.keyword || ''}%`)
          break
      }
    }

    if (filters?.dateRange) {
      where.createdAt = Between(
        new Date(filters.dateRange.start),
        new Date(filters.dateRange.end)
      )
    }

    if (filters?.strokeCount) {
      where.strokeCount = Between(
        filters.strokeCount.min,
        filters.strokeCount.max
      )
    }

    const [terms, total] = await this.termRepository.findAndCount({
      where,
      relations: ['category', 'creator', 'updater'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    })

    return {
      terms: terms.map(term => ({
        ...term,
        category: term.category?.name || '',
        createdBy: term.creator?.username || '',
        updatedBy: term.updater?.username || '',
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  async getTerm(id: string) {
    const term = await this.termRepository.findOne({
      where: { id },
      relations: ['category', 'creator', 'updater'],
    })

    if (!term) {
      throw new Error('詞條不存在')
    }

    return {
      ...term,
      category: term.category?.name || '',
      createdBy: term.creator?.username || '',
      updatedBy: term.updater?.username || '',
    }
  }

  async createTerm(termData: Partial<BuddhistTerm>, userId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id: termData.categoryId },
    })

    if (!category) {
      throw new Error('分類不存在')
    }

    // 計算筆畫數
    const strokeCount = this.calculateStrokeCount(termData.term || '')

    const term = this.termRepository.create({
      ...termData,
      strokeCount,
      createdBy: userId,
      updatedBy: userId,
      status: 'active',
    })

    const savedTerm = await this.termRepository.save(term)
    
    // 記錄審計日誌
    await this.logAudit('CREATE_TERM', 'BuddhistTerm', savedTerm.id, userId)

    return this.getTerm(savedTerm.id)
  }

  async updateTerm(id: string, termData: Partial<BuddhistTerm>, userId: string) {
    const term = await this.termRepository.findOne({ where: { id } })
    
    if (!term) {
      throw new Error('詞條不存在')
    }

    // 如果修改了分類，驗證分類存在
    if (termData.categoryId && termData.categoryId !== term.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: termData.categoryId },
      })
      
      if (!category) {
        throw new Error('分類不存在')
      }
    }

    // 重新計算筆畫數（如果詞條名稱改變）
    if (termData.term && termData.term !== term.term) {
      termData.strokeCount = this.calculateStrokeCount(termData.term)
    }

    const updatedTerm = await this.termRepository.save({
      ...term,
      ...termData,
      updatedBy: userId,
      updatedAt: new Date(),
    })

    // 記錄審計日誌
    await this.logAudit('UPDATE_TERM', 'BuddhistTerm', id, userId)

    return this.getTerm(updatedTerm.id)
  }

  async deleteTerm(id: string, userId: string) {
    const term = await this.termRepository.findOne({ where: { id } })
    
    if (!term) {
      throw new Error('詞條不存在')
    }

    // 軟刪除：將狀態改為inactive
    await this.termRepository.update(id, {
      status: 'inactive',
      updatedBy: userId,
      updatedAt: new Date(),
    })

    // 記錄審計日誌
    await this.logAudit('DELETE_TERM', 'BuddhistTerm', id, userId)

    return { message: '詞條已刪除' }
  }

  async searchTerms(keyword: string, filters?: any) {
    const where: FindOptionsWhere<BuddhistTerm> = { status: 'active' }

    if (keyword) {
      where.term = Like(`%${keyword}%`)
    }

    if (filters?.categoryId) {
      where.categoryId = filters.categoryId
    }

    const [terms, total] = await this.termRepository.findAndCount({
      where,
      relations: ['category', 'creator', 'updater'],
      order: { term: 'ASC' },
    })

    return {
      terms: terms.map(term => ({
        ...term,
        category: term.category?.name || '',
        createdBy: term.creator?.username || '',
        updatedBy: term.updater?.username || '',
      })),
      total,
    }
  }

  async advancedSearch(filters: any) {
    const query = this.termRepository
      .createQueryBuilder('term')
      .leftJoinAndSelect('term.category', 'category')
      .leftJoinAndSelect('term.creator', 'creator')
      .leftJoinAndSelect('term.updater', 'updater')
      .where('term.status = :status', { status: 'active' })

    if (filters.keyword) {
      query.andWhere(
        '(term.term LIKE :keyword OR term.chineseMeaning LIKE :keyword OR term.englishMeaning LIKE :keyword)',
        { keyword: `%${filters.keyword}%` }
      )
    }

    if (filters.categoryId) {
      query.andWhere('term.categoryId = :categoryId', { categoryId: filters.categoryId })
    }

    if (filters.source) {
      query.andWhere('term.source LIKE :source', { source: `%${filters.source}%` })
    }

    if (filters.dateRange) {
      query.andWhere('term.createdAt BETWEEN :start AND :end', {
        start: filters.dateRange.start,
        end: filters.dateRange.end,
      })
    }

    if (filters.strokeCount) {
      query.andWhere('term.strokeCount BETWEEN :min AND :max', {
        min: filters.strokeCount.min,
        max: filters.strokeCount.max,
      })
    }

    const [terms, total] = await query
      .orderBy('term.createdAt', 'DESC')
      .getManyAndCount()

    return {
      terms: terms.map(term => ({
        ...term,
        category: term.category?.name || '',
        createdBy: term.creator?.username || '',
        updatedBy: term.updater?.username || '',
      })),
      total,
    }
  }

  private calculateStrokeCount(text: string): number {
    // 簡化的筆畫計算，實際應用中需要使用專業的漢字筆畫庫
    const strokeMap: { [key: string]: number } = {
      '一': 1, '二': 2, '三': 3, '四': 5, '五': 4,
      '六': 4, '七': 2, '八': 2, '九': 2, '十': 2,
      '百': 6, '千': 3, '萬': 12, '億': 15, '兆': 6,
    }
    
    let totalStrokes = 0
    for (const char of text) {
      totalStrokes += strokeMap[char] || 8 // 默認8畫
    }
    return totalStrokes
  }

  private async logAudit(action: string, resourceType: string, resourceId: string, userId: string) {
    try {
      const auditLogRepository = AppDataSource.getRepository('AuditLog')
      const auditLog = auditLogRepository.create({
        userId,
        action,
        resourceType,
        resourceId,
        createdAt: new Date(),
      })
      await auditLogRepository.save(auditLog)
    } catch (error) {
      console.error('審計日誌記錄失敗:', error)
    }
  }
}