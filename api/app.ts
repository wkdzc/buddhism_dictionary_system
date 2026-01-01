import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initializeDatabase } from './config/database'
import { requestLogger, errorLogger } from './middleware/logger'
import { termRoutes } from './controllers/TermController'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

// 中間件
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(requestLogger)

// 健康檢查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 註冊路由
termRoutes.forEach(route => {
  const { method, path, middleware = [], handler } = route
  const allMiddleware = [...middleware, handler]
  
  switch (method) {
    case 'get':
      app.get(path, ...allMiddleware)
      break
    case 'post':
      app.post(path, ...allMiddleware)
      break
    case 'put':
      app.put(path, ...allMiddleware)
      break
    case 'delete':
      app.delete(path, ...allMiddleware)
      break
    default:
      console.warn(`不支援的HTTP方法: ${method}`)
  }
})

// 404處理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: '請求的資源不存在',
    },
  })
})

// 錯誤處理
app.use(errorLogger)

// 初始化數據庫並啟動服務器
async function startServer() {
  try {
    await initializeDatabase()
    
    app.listen(PORT, () => {
      console.log(`🚀 服務器啟動成功，端口: ${PORT}`)
      console.log(`📊 環境: ${process.env.NODE_ENV || 'development'}`)
      console.log(`📝 API文檔: http://localhost:${PORT}/api-docs`)
    })
  } catch (error) {
    console.error('❌ 服務器啟動失敗:', error)
    process.exit(1)
  }
}

startServer()

export default app
