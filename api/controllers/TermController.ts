import { Request, Response } from 'express'
import Joi from 'joi'
import { TermService } from '../services/TermService'
import { validateRequest, validateQuery, validateParams } from '../middleware/validation'
import { authenticate, authorize } from '../middleware/auth'
import { AuthRequest } from '../middleware/auth'

const termService = new TermService()

// 驗證模式
const createTermSchema = Joi.object({
  term: Joi.string().required().max(100),
  categoryId: Joi.string().uuid().required(),
  pinyin: Joi.string().max(200).optional(),
  sanskrit: Joi.string().max(200).optional(),
  pali: Joi.string().max(200).optional(),
  tibetan: Joi.string().max(200).optional(),
  chineseMeaning: Joi.string().required(),
  englishMeaning: Joi.string().optional(),
  tibetanMeaning: Joi.string().optional(),
  source: Joi.string().max(500).optional(),
  references: Joi.array().items(Joi.string()).optional(),
  academicNotes: Joi.string().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  audio: Joi.array().items(Joi.string().uri()).optional(),
})

const updateTermSchema = Joi.object({
  term: Joi.string().max(100).optional(),
  categoryId: Joi.string().uuid().optional(),
  pinyin: Joi.string().max(200).optional(),
  sanskrit: Joi.string().max(200).optional(),
  pali: Joi.string().max(200).optional(),
  tibetan: Joi.string().max(200).optional(),
  chineseMeaning: Joi.string().optional(),
  englishMeaning: Joi.string().optional(),
  tibetanMeaning: Joi.string().optional(),
  source: Joi.string().max(500).optional(),
  references: Joi.array().items(Joi.string()).optional(),
  academicNotes: Joi.string().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  audio: Joi.array().items(Joi.string().uri()).optional(),
})

const searchQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  keyword: Joi.string().optional(),
  categoryId: Joi.string().uuid().optional(),
  language: Joi.string().valid('chinese', 'english', 'tibetan').optional(),
})

const paramsSchema = Joi.object({
  id: Joi.string().uuid().required(),
})

export class TermController {
  // 獲取詞條列表
  async getTerms(req: AuthRequest, res: Response) {
    try {
      const { page, limit, keyword, categoryId, language } = req.query
      const filters = {
        keyword: keyword as string,
        categoryId: categoryId as string,
        language: language as string,
      }
      
      const result = await termService.getTerms(
        parseInt(page as string) || 1,
        parseInt(limit as string) || 20,
        filters
      )
      
      res.json({
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('獲取詞條列表錯誤:', error)
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_TERMS_ERROR',
          message: error instanceof Error ? error.message : '獲取詞條列表失敗',
        },
      })
    }
  }

  // 獲取單個詞條
  async getTerm(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params
      const term = await termService.getTerm(id)
      
      res.json({
        success: true,
        data: term,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('獲取詞條錯誤:', error)
      res.status(error instanceof Error && error.message === '詞條不存在' ? 404 : 500).json({
        success: false,
        error: {
          code: 'GET_TERM_ERROR',
          message: error instanceof Error ? error.message : '獲取詞條失敗',
        },
      })
    }
  }

  // 創建新詞條
  async createTerm(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: '需要登錄才能創建詞條' },
        })
      }

      const term = await termService.createTerm(req.body, req.user.id)
      
      res.status(201).json({
        success: true,
        data: term,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('創建詞條錯誤:', error)
      res.status(500).json({
        success: false,
        error: {
          code: 'CREATE_TERM_ERROR',
          message: error instanceof Error ? error.message : '創建詞條失敗',
        },
      })
    }
  }

  // 更新詞條
  async updateTerm(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: '需要登錄才能更新詞條' },
        })
      }

      const { id } = req.params
      const term = await termService.updateTerm(id, req.body, req.user.id)
      
      res.json({
        success: true,
        data: term,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('更新詞條錯誤:', error)
      res.status(error instanceof Error && error.message === '詞條不存在' ? 404 : 500).json({
        success: false,
        error: {
          code: 'UPDATE_TERM_ERROR',
          message: error instanceof Error ? error.message : '更新詞條失敗',
        },
      })
    }
  }

  // 刪除詞條
  async deleteTerm(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: '需要登錄才能刪除詞條' },
        })
      }

      const { id } = req.params
      const result = await termService.deleteTerm(id, req.user.id)
      
      res.json({
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('刪除詞條錯誤:', error)
      res.status(error instanceof Error && error.message === '詞條不存在' ? 404 : 500).json({
        success: false,
        error: {
          code: 'DELETE_TERM_ERROR',
          message: error instanceof Error ? error.message : '刪除詞條失敗',
        },
      })
    }
  }

  // 搜索詞條
  async searchTerms(req: AuthRequest, res: Response) {
    try {
      const { q, categoryId } = req.query
      const result = await termService.searchTerms(q as string, { categoryId })
      
      res.json({
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('搜索詞條錯誤:', error)
      res.status(500).json({
        success: false,
        error: {
          code: 'SEARCH_TERMS_ERROR',
          message: error instanceof Error ? error.message : '搜索詞條失敗',
        },
      })
    }
  }

  // 高級搜索
  async advancedSearch(req: AuthRequest, res: Response) {
    try {
      const result = await termService.advancedSearch(req.body)
      
      res.json({
        success: true,
        data: result,
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0.0',
        },
      })
    } catch (error) {
      console.error('高級搜索錯誤:', error)
      res.status(500).json({
        success: false,
        error: {
          code: 'ADVANCED_SEARCH_ERROR',
          message: error instanceof Error ? error.message : '高級搜索失敗',
        },
      })
    }
  }
}

// 路由配置
export const termRoutes = [
  {
    method: 'get',
    path: '/terms',
    middleware: [validateQuery(searchQuerySchema)],
    handler: (req: AuthRequest, res: Response) => new TermController().getTerms(req, res),
  },
  {
    method: 'get',
    path: '/terms/:id',
    middleware: [validateParams(paramsSchema)],
    handler: (req: AuthRequest, res: Response) => new TermController().getTerm(req, res),
  },
  {
    method: 'post',
    path: '/terms',
    middleware: [authenticate, authorize(['editor', 'admin']), validateRequest(createTermSchema)],
    handler: (req: AuthRequest, res: Response) => new TermController().createTerm(req, res),
  },
  {
    method: 'put',
    path: '/terms/:id',
    middleware: [authenticate, authorize(['editor', 'admin']), validateParams(paramsSchema), validateRequest(updateTermSchema)],
    handler: (req: AuthRequest, res: Response) => new TermController().updateTerm(req, res),
  },
  {
    method: 'delete',
    path: '/terms/:id',
    middleware: [authenticate, authorize(['editor', 'admin']), validateParams(paramsSchema)],
    handler: (req: AuthRequest, res: Response) => new TermController().deleteTerm(req, res),
  },
  {
    method: 'get',
    path: '/search',
    middleware: [validateQuery(Joi.object({ q: Joi.string().required() }))],
    handler: (req: AuthRequest, res: Response) => new TermController().searchTerms(req, res),
  },
  {
    method: 'post',
    path: '/search/advanced',
    middleware: [validateRequest(Joi.object({}))],
    handler: (req: AuthRequest, res: Response) => new TermController().advancedSearch(req, res),
  },
]