import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'
import { AppDataSource } from '../config/database'
import { User } from '../entities/User'
import { AuditLog } from '../entities/AuditLog'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h'

export interface AuthRequest extends Request {
  user?: User
}

export const generateToken = (user: User): string => {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      email: user.email, 
      role: user.role 
    },
    JWT_SECRET as string,
    { expiresIn: JWT_EXPIRES_IN as string }
  )
}

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, JWT_SECRET as string)
  } catch (error) {
    return null
  }
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: { code: 'UNAUTHORIZED', message: '未提供認證令牌' } 
      })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        error: { code: 'INVALID_TOKEN', message: '無效的認證令牌' } 
      })
    }

    const userRepository = AppDataSource.getRepository(User)
    const user = await userRepository.findOne({ 
      where: { id: decoded.id, isActive: true } 
    })

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: { code: 'USER_NOT_FOUND', message: '用戶不存在或已被禁用' } 
      })
    }

    req.user = user
    next()
  } catch (error) {
    console.error('認證中間件錯誤:', error)
    res.status(500).json({ 
      success: false, 
      error: { code: 'AUTH_ERROR', message: '認證過程中發生錯誤' } 
    })
  }
}

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: { code: 'UNAUTHORIZED', message: '需要登錄才能訪問' } 
      })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: { code: 'FORBIDDEN', message: '沒有權限訪問此資源' } 
      })
    }

    next()
  }
}

export const auditLog = (action: string, resourceType: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const originalSend = res.send.bind(res)
    
    res.send = function(body: any): Response {
      // 記錄審計日誌
      if (req.user) {
        const auditLogRepository = AppDataSource.getRepository(AuditLog)
        const auditLog = auditLogRepository.create({
          userId: req.user.id,
          action,
          resourceType,
          resourceId: req.params.id || 'unknown',
          changes: {
            method: req.method,
            url: req.url,
            body: req.body,
            statusCode: res.statusCode
          },
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || ''
        })
        
        auditLogRepository.save(auditLog).catch(error => {
          console.error('審計日誌保存失敗:', error)
        })
      }
      
      return originalSend(body)
    }
    
    next()
  }
}