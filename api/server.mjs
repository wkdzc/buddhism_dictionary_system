import express from 'express'
import cors from 'cors'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const sqlite3 = require('sqlite3').verbose()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3006
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// 中間件
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 確保數據目錄存在
const dataDir = path.join(__dirname, '../data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

// 連接SQLite數據庫
const db = new sqlite3.Database(path.join(dataDir, 'buddhism_dict.db'))

// 初始化數據庫表
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    // 創建用戶表
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('viewer', 'corrector', 'editor', 'admin')) DEFAULT 'viewer',
        permissions TEXT,
        is_active BOOLEAN DEFAULT 1,
        profile TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 創建分類表
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        sort_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 創建詞彙表
    db.run(`
      CREATE TABLE IF NOT EXISTS buddhist_terms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        term TEXT NOT NULL,
        chinese_meaning TEXT,
        english_meaning TEXT,
        tibetan_meaning TEXT,
        sanskrit TEXT,
        pinyin TEXT,
        category_id INTEGER,
        description TEXT,
        etymology TEXT,
        usage_notes TEXT,
        cultural_context TEXT,
        synonyms TEXT,
        related_terms TEXT,
        audio_url TEXT,
        images TEXT,
        sources TEXT,
        difficulty_level INTEGER CHECK(difficulty_level BETWEEN 1 AND 5) DEFAULT 3,
        is_verified BOOLEAN DEFAULT 0,
        created_by INTEGER,
        updated_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id),
        FOREIGN KEY (created_by) REFERENCES users(id),
        FOREIGN KEY (updated_by) REFERENCES users(id)
      )
    `)

    // 創建建議表
    db.run(`
      CREATE TABLE IF NOT EXISTS suggestions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT CHECK(type IN ('new', 'correction')) NOT NULL,
        term_id INTEGER,
        term_data TEXT,
        reason TEXT,
        status TEXT CHECK(status IN ('pending', 'approved', 'rejected', 'merged')) DEFAULT 'pending',
        submitted_by INTEGER NOT NULL,
        reviewed_by INTEGER,
        reviewed_at DATETIME,
        review_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (term_id) REFERENCES buddhist_terms(id),
        FOREIGN KEY (submitted_by) REFERENCES users(id),
        FOREIGN KEY (reviewed_by) REFERENCES users(id)
      )
    `)

    // 創建審計日誌表
    db.run(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id TEXT,
        changes TEXT,
        ip_address TEXT,
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `)

    // 創建文件表
    db.run(`
      CREATE TABLE IF NOT EXISTS files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        path TEXT NOT NULL,
        uploaded_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uploaded_by) REFERENCES users(id)
      )
    `)

    // 插入默認數據
    setTimeout(() => {
      // 插入默認分類
      const defaultCategories = [
        { name: '術語', description: '佛教專業術語', sort_order: 1 },
        { name: '人名', description: '佛教人物名稱', sort_order: 2 },
        { name: '經名', description: '佛教經典名稱', sort_order: 3 },
        { name: '地名', description: '佛教聖地地名', sort_order: 4 },
        { name: '法器', description: '佛教法器名稱', sort_order: 5 },
      ]

      defaultCategories.forEach(category => {
        db.run(
          'INSERT OR IGNORE INTO categories (name, description, sort_order) VALUES (?, ?, ?)',
          [category.name, category.description, category.sort_order]
        )
      })

      // 插入默認管理員用戶
      const adminPassword = bcrypt.hashSync('admin123', 10)
      db.run(
        'INSERT OR IGNORE INTO users (username, email, password, role, permissions, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        ['admin', 'admin@buddhism-dict.com', adminPassword, 'admin', '*', 1]
      )

      // 插入其他測試用戶
      const editorPassword = bcrypt.hashSync('editor123', 10)
      db.run(
        'INSERT OR IGNORE INTO users (username, email, password, role, permissions, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        ['editor', 'editor@buddhism-dict.com', editorPassword, 'editor', 'create,update', 1]
      )

      const correctorPassword = bcrypt.hashSync('corrector123', 10)
      db.run(
        'INSERT OR IGNORE INTO users (username, email, password, role, permissions, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        ['corrector', 'corrector@buddhism-dict.com', correctorPassword, 'corrector', 'suggest', 1]
      )

      const viewerPassword = bcrypt.hashSync('viewer123', 10)
      db.run(
        'INSERT OR IGNORE INTO users (username, email, password, role, permissions, is_active) VALUES (?, ?, ?, ?, ?, ?)',
        ['viewer', 'viewer@buddhism-dict.com', viewerPassword, 'viewer', 'read', 1]
      )

      console.log('數據庫初始化完成')

      // 插入示例詞彙數據
      const sampleTerms = [
        {
          term: '菩提心',
          chinese_meaning: '覺悟的心，追求佛道的心願',
          english_meaning: 'Bodhicitta, the mind of enlightenment',
          sanskrit: 'Bodhicitta',
          pinyin: 'pú tí xīn',
          category_id: 1,
          description: '菩提心是佛教修行者追求覺悟、利益眾生的心願，是大乘佛教的核心概念',
          etymology: '梵文bodhi(覺悟) + citta(心)',
          difficulty_level: 3,
          is_verified: 1,
          created_by: 1
        },
        {
          term: '釋迦牟尼佛',
          chinese_meaning: '佛教的創始人，歷史上的佛陀',
          english_meaning: 'Shakyamuni Buddha, the historical Buddha',
          sanskrit: 'Śākyamuni',
          pinyin: 'shì jiā móu ní fó',
          category_id: 2,
          description: '釋迦牟尼佛是古印度迦毗羅衛國的王子，捨棄王位出家修行，最終在菩提樹下證得無上正等正覺',
          etymology: '釋迦族(Śākya)的聖者(muni)',
          difficulty_level: 1,
          is_verified: 1,
          created_by: 1
        },
        {
          term: '金剛經',
          chinese_meaning: '金剛般若波羅蜜經的簡稱，重要的大乘佛教經典',
          english_meaning: 'Diamond Sutra, the Diamond Perfection of Wisdom Sutra',
          sanskrit: 'Vajracchedikā Prajñāpāramitā Sūtra',
          pinyin: 'jīn gāng jīng',
          category_id: 3,
          description: '《金剛經》是大乘佛教的重要經典，主要講述空性智慧，強調一切現象皆無自性',
          etymology: '金剛(vajra)比喻智慧的堅固不壞',
          difficulty_level: 4,
          is_verified: 1,
          created_by: 1
        },
        {
          term: '菩提伽耶',
          chinese_meaning: '佛陀證悟成道的地方，位於印度比哈爾邦',
          english_meaning: 'Bodh Gaya, the place of Buddha\'s enlightenment',
          sanskrit: 'Bodh Gayā',
          pinyin: 'pú tí qié yé',
          category_id: 4,
          description: '菩提伽耶是佛教四大聖地之一，這裡的菩提樹下設有金剛座，相傳是佛陀證悟的地方',
          etymology: '覺悟(bodhi)的地方(gayā)',
          difficulty_level: 2,
          is_verified: 1,
          created_by: 1
        },
        {
          term: '木魚',
          chinese_meaning: '佛教法器，用於誦經時節拍和召集僧眾',
          english_meaning: 'Wooden fish, a Buddhist percussion instrument',
          category_id: 5,
          description: '木魚是佛教寺院中常見的法器，形狀像魚，中間挖空，用木槌敲擊發聲，象徵精進不懈',
          etymology: '因其形狀像魚而得名',
          difficulty_level: 1,
          is_verified: 1,
          created_by: 1
        }
      ]

      sampleTerms.forEach((term, index) => {
        db.run(`
          INSERT OR IGNORE INTO buddhist_terms (
            term, chinese_meaning, english_meaning, sanskrit, pinyin,
            category_id, description, etymology, difficulty_level, is_verified, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          term.term, term.chinese_meaning, term.english_meaning, term.sanskrit, term.pinyin,
          term.category_id, term.description, term.etymology, term.difficulty_level,
          term.is_verified, term.created_by
        ])
      })

      resolve(true)
    }, 1000)
  })
}

// JWT認證中間件
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: '未提供認證令牌' }
    })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: '無效的認證令牌' }
    })
  }
}

// 授權中間件
const authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: '需要登錄才能訪問' }
      })
    }

    // 這裡需要從數據庫獲取用戶信息來檢查角色
    db.get('SELECT role FROM users WHERE id = ?', [req.user.id], (err, user) => {
      if (err || !user) {
        return res.status(401).json({
          success: false,
          error: { code: 'USER_NOT_FOUND', message: '用戶不存在' }
        })
      }

      if (!roles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: '沒有權限訪問此資源' }
        })
      }

      next()
    })
  }
}

// 路由

// 健康檢查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 用戶登錄
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_INPUT', message: '用戶名和密碼為必填項' }
    })
  }

  db.get('SELECT * FROM users WHERE username = ? AND is_active = 1', [username], (err, user) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: '用戶名或密碼錯誤' }
      })
    }

    const isValidPassword = bcrypt.compareSync(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: '用戶名或密碼錯誤' }
      })
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '2h' }
    )

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions ? user.permissions.split(',') : []
        }
      }
    })
  })
})

// 獲取分類列表
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories ORDER BY sort_order', (err, rows) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    res.json({
      success: true,
      data: rows
    })
  })
})

// 獲取詞彙列表（支持搜索）
app.get('/api/terms', (req, res) => {
  const { search, category, verified, page = 1, limit = 20 } = req.query

  let query = `
    SELECT bt.*, c.name as category_name, u.username as created_by_name
    FROM buddhist_terms bt
    LEFT JOIN categories c ON bt.category_id = c.id
    LEFT JOIN users u ON bt.created_by = u.id
    WHERE 1=1
  `

  const params = []

  if (search) {
    query += ` AND (bt.term LIKE ? OR bt.chinese_meaning LIKE ? OR bt.english_meaning LIKE ?)`
    params.push(`%${search}%`, `%${search}%`, `%${search}%`)
  }

  if (category) {
    query += ` AND bt.category_id = ?`
    params.push(category)
  }

  if (verified !== undefined) {
    query += ` AND bt.is_verified = ?`
    params.push(verified === 'true' ? 1 : 0)
  }

  query += ` ORDER BY bt.created_at DESC`

  const offset = (page - 1) * limit
  query += ` LIMIT ? OFFSET ?`
  params.push(limit, offset)

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    // 獲取總數
    let countQuery = 'SELECT COUNT(*) as total FROM buddhist_terms bt WHERE 1=1'
    const countParams = []

    if (search) {
      countQuery += ` AND (bt.term LIKE ? OR bt.chinese_meaning LIKE ? OR bt.english_meaning LIKE ?)`
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (category) {
      countQuery += ` AND bt.category_id = ?`
      countParams.push(category)
    }

    if (verified !== undefined) {
      countQuery += ` AND bt.is_verified = ?`
      countParams.push(verified === 'true' ? 1 : 0)
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        return res.status(500).json({
          success: false,
          error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
        })
      }

      res.json({
        success: true,
        data: {
          terms: rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: countResult.total,
            pages: Math.ceil(countResult.total / limit)
          }
        }
      })
    })
  })
})

// 獲取單個詞彙
app.get('/api/terms/:id', (req, res) => {
  const { id } = req.params

  db.get(`
    SELECT bt.*, c.name as category_name, u.username as created_by_name
    FROM buddhist_terms bt
    LEFT JOIN categories c ON bt.category_id = c.id
    LEFT JOIN users u ON bt.created_by = u.id
    WHERE bt.id = ?
  `, [id], (err, row) => {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    if (!row) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '詞彙不存在' }
      })
    }

    res.json({
      success: true,
      data: row
    })
  })
})

// 創建新詞彙（需要認證）
app.post('/api/terms', authenticate, authorize(['editor', 'admin']), (req, res) => {
  const {
    term, chineseMeaning, englishMeaning, tibetanMeaning, sanskrit, pinyin,
    categoryId, description, etymology, usageNotes, culturalContext,
    synonyms, relatedTerms, difficultyLevel, sources
  } = req.body

  if (!term) {
    return res.status(400).json({
      success: false,
      error: { code: 'INVALID_INPUT', message: '詞彙名稱為必填項' }
    })
  }

  db.run(`
    INSERT INTO buddhist_terms (
      term, chinese_meaning, english_meaning, tibetan_meaning, sanskrit, pinyin,
      category_id, description, etymology, usage_notes, cultural_context,
      synonyms, related_terms, difficulty_level, sources, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    term, chineseMeaning, englishMeaning, tibetanMeaning, sanskrit, pinyin,
    categoryId, description, etymology, usageNotes, culturalContext,
    synonyms, relatedTerms, difficultyLevel, sources, req.user.id
  ], function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    res.json({
      success: true,
      data: { id: this.lastID }
    })
  })
})

// 更新詞彙（需要認證）
app.put('/api/terms/:id', authenticate, authorize(['editor', 'admin']), (req, res) => {
  const { id } = req.params
  const {
    term, chineseMeaning, englishMeaning, tibetanMeaning, sanskrit, pinyin,
    categoryId, description, etymology, usageNotes, culturalContext,
    synonyms, relatedTerms, difficultyLevel, sources, isVerified
  } = req.body

  db.run(`
    UPDATE buddhist_terms SET
      term = ?, chinese_meaning = ?, english_meaning = ?, tibetan_meaning = ?, sanskrit = ?, pinyin = ?,
      category_id = ?, description = ?, etymology = ?, usage_notes = ?, cultural_context = ?,
      synonyms = ?, related_terms = ?, difficulty_level = ?, sources = ?, is_verified = ?, updated_by = ?
    WHERE id = ?
  `, [
    term, chineseMeaning, englishMeaning, tibetanMeaning, sanskrit, pinyin,
    categoryId, description, etymology, usageNotes, culturalContext,
    synonyms, relatedTerms, difficultyLevel, sources, isVerified, req.user.id, id
  ], function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    if (this.changes === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '詞彙不存在' }
      })
    }

    res.json({
      success: true,
      message: '詞彙更新成功'
    })
  })
})

// 刪除詞彙（需要認證）
app.delete('/api/terms/:id', authenticate, authorize(['admin']), (req, res) => {
  const { id } = req.params

  db.run('DELETE FROM buddhist_terms WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({
        success: false,
        error: { code: 'DATABASE_ERROR', message: '數據庫錯誤' }
      })
    }

    if (this.changes === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '詞彙不存在' }
      })
    }

    res.json({
      success: true,
      message: '詞彙刪除成功'
    })
  })
})

// 初始化數據庫並啟動服務器
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 服務器啟動成功，端口: ${PORT}`)
    console.log(`📊 環境: ${process.env.NODE_ENV || 'development'}`)
  })
}).catch(err => {
  console.error('❌ 數據庫初始化失敗:', err)
  process.exit(1)
})

export default app