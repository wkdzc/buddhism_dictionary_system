# 佛學詞彙管理系統技術架構文檔

## 1. 架構概覽

### 1.1 系統架構圖
```
┌─────────────────────────────────────────────────────────────┐
│                    前端層 (Frontend)                         │
├─────────────────────────────────────────────────────────────┤
│  React 18 + TypeScript + Vite                              │
│  ├── UI組件庫：Element Plus (無障礙適配版)                  │
│  ├── 狀態管理：Pinia                                       │
│  ├── 路由管理：React Router v6                             │
│  ├── 富文本編輯器：Quill.js / TinyMCE                     │
│  ├── 文件上傳：Multer (後端) + 前端組件                      │
│  └── 導出功能：jsPDF + SheetJS                            │
├─────────────────────────────────────────────────────────────┤
│                    API網關層 (API Gateway)                   │
├─────────────────────────────────────────────────────────────┤
│  Node.js + Express.js + TypeScript                         │
│  ├── 身份認證：JWT + Passport.js                           │
│  ├── 請求驗證：Joi / Yup                                   │
│  ├── 速率限制：express-rate-limit                         │
│  ├── 日誌記錄：Winston                                   │
│  └── 錯誤處理：集中式錯誤處理中間件                        │
├─────────────────────────────────────────────────────────────┤
│                    業務邏輯層 (Business Logic)              │
├─────────────────────────────────────────────────────────────┤
│  控制器層 (Controllers)                                     │
│  ├── 詞條控制器：TermController                           │
│  ├── 用戶控制器：UserController                           │
│  ├── 分類控制器：CategoryController                       │
│  ├── 搜索控制器：SearchController                         │
│  ├── 審核控制器：ReviewController                         │
│  └── 文件控制器：FileController                           │
│                                                             │
│  服務層 (Services)                                          │
│  ├── 詞條服務：TermService                               │
│  ├── 用戶服務：UserService                               │
│  ├── 搜索服務：SearchService (包含全文檢索)                 │
│  ├── 審核服務：ReviewService                             │
│  ├── 文件服務：FileService                               │
│  └── 權限服務：PermissionService                           │
├─────────────────────────────────────────────────────────────┤
│                    數據訪問層 (Data Access Layer)          │
├─────────────────────────────────────────────────────────────┤
│  TypeORM + 數據庫連接池                                     │
│  ├── 實體定義：Term, User, Category, Suggestion, File      │
│  ├── 倉儲模式：Repository Pattern                         │
│  ├── 數據驗證：實體裝飾器                                 │
│  └── 遷移管理：TypeORM Migrations                         │
├─────────────────────────────────────────────────────────────┤
│                    數據存儲層 (Data Storage)               │
├─────────────────────────────────────────────────────────────┤
│  主數據庫：SQLite (開發) → MySQL 8+ (生產)                  │
│  ├── 詞條表：buddhist_terms                                │
│  ├── 用戶表：users                                        │
│  ├── 分類表：categories                                   │
│  ├── 建議表：suggestions                                  │
│  ├── 文件表：files                                        │
│  └── 日誌表：audit_logs                                   │
│                                                             │
│  文件存儲：本地文件系統 / AWS S3 (生產)                      │
│  ├── 圖片文件：/uploads/images/                            │
│  ├── 音頻文件：/uploads/audio/                             │
│  └── 其他文件：/uploads/documents/                         │
└─────────────────────────────────────────────────────────────┘
```

## 2. 前端架構設計

### 2.1 技術選型
- **框架**：React 18 + TypeScript
- **構建工具**：Vite (替代Create React App)
- **UI組件庫**：Element Plus (無障礙適配版)
- **狀態管理**：Pinia (替代Redux)
- **路由**：React Router v6
- **HTTP客戶端**：Axios
- **表單驗證**：React Hook Form + Yup
- **富文本編輯器**：Quill.js (輕量級) / TinyMCE (功能豐富)

### 2.2 項目結構
```
src/
├── components/           # 可復用組件
│   ├── common/          # 通用組件
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Modal/
│   │   └── Loading/
│   ├── layout/          # 佈局組件
│   │   ├── Header/
│   │   ├── Sidebar/
│   │   └── Footer/
│   ├── search/          # 搜索相關組件
│   │   ├── SearchBar/
│   │   ├── FilterPanel/
│   │   └── SearchResults/
│   └── term/            # 詞條相關組件
│       ├── TermCard/
│       ├── TermForm/
│       └── TermDetail/
├── pages/               # 頁面組件
│   ├── Home/
│   ├── Search/
│   ├── Term/
│   ├── Admin/
│   └── Login/
├── hooks/               # 自定義Hooks
│   ├── useAuth.ts
│   ├── useSearch.ts
│   └── usePagination.ts
├── stores/              # Pinia狀態管理
│   ├── auth.ts
│   ├── terms.ts
│   └── search.ts
├── services/            # API服務
│   ├── api.ts
│   ├── auth.ts
│   └── terms.ts
├── utils/               # 工具函數
│   ├── format.ts
│   ├── validation.ts
│   └── constants.ts
├── types/               # TypeScript類型定義
│   ├── term.ts
│   ├── user.ts
│   └── api.ts
└── assets/              # 靜態資源
    ├── images/
    ├── styles/
    └── icons/
```

### 2.3 組件設計原則
1. **單一職責原則**：每個組件只負責一個功能
2. **組合優於繼承**：使用組合模式構建複雜組件
3. **無狀態組件優先**：盡量使用無狀態組件
4. **自定義Hooks**：提取可復用邏輯到自定義Hooks
5. **類型安全**：完整的TypeScript類型定義

## 3. 後端架構設計

### 3.1 技術選型
- **運行時**：Node.js 18+ LTS
- **框架**：Express.js + TypeScript
- **ORM**：TypeORM
- **認證**：JWT + Passport.js
- **驗證**：Joi / Yup
- **日誌**：Winston
- **文件上傳**：Multer
- **文檔**：Swagger UI + OpenAPI 3.0

### 3.2 項目結構
```
api/
├── controllers/         # 控制器層
│   ├── auth.controller.ts
│   ├── term.controller.ts
│   ├── category.controller.ts
│   ├── search.controller.ts
│   ├── review.controller.ts
│   └── file.controller.ts
├── services/           # 服務層
│   ├── auth.service.ts
│   ├── term.service.ts
│   ├── search.service.ts
│   ├── review.service.ts
│   └── file.service.ts
├── repositories/       # 數據訪問層
│   ├── term.repository.ts
│   ├── user.repository.ts
│   └── category.repository.ts
├── entities/           # 數據實體
│   ├── term.entity.ts
│   ├── user.entity.ts
│   ├── category.entity.ts
│   └── suggestion.entity.ts
├── middleware/         # 中間件
│   ├── auth.middleware.ts
│   ├── validation.middleware.ts
│   ├── error.middleware.ts
│   └── logger.middleware.ts
├── utils/              # 工具函數
│   ├── database.ts
│   ├── jwt.ts
│   └── validators.ts
├── config/             # 配置文件
│   ├── database.ts
│   ├── auth.ts
│   └── server.ts
└── types/              # 類型定義
    ├── api.ts
    ├── auth.ts
    └── term.ts
```

### 3.3 API設計規範

#### RESTful API原則
```typescript
// 詞條管理
GET    /api/terms              # 獲取詞條列表
POST   /api/terms              # 創建新詞條
GET    /api/terms/:id          # 獲取單個詞條
PUT    /api/terms/:id          # 更新詞條
DELETE /api/terms/:id          # 刪除詞條

// 搜索功能
GET    /api/search?q=keyword   # 基本搜索
POST   /api/search/advanced     # 高級搜索
GET    /api/search/suggestions # 搜索建議

// 用戶管理
POST   /api/auth/login          # 用戶登錄
POST   /api/auth/register       # 用戶註冊
POST   /api/auth/refresh        # 刷新令牌
GET    /api/users/profile       # 獲取用戶資料

// 審核管理
GET    /api/reviews/pending     # 獲取待審核項目
POST   /api/reviews/:id/approve # 批准建議
POST   /api/reviews/:id/reject  # 拒絕建議
```

#### 統一響應格式
```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    timestamp: string;
    version: string;
  };
}

interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

## 4. 數據庫設計

### 4.1 實體關係圖
```mermaid
erDiagram
    User {
        string id PK
        string username UK
        string email UK
        string password
        string role
        boolean isActive
        datetime createdAt
        datetime lastLoginAt
    }
    
    BuddhistTerm {
        string id PK
        string term
        string categoryId FK
        string pinyin
        string sanskrit
        string pali
        string tibetan
        string chineseMeaning
        string englishMeaning
        string tibetanMeaning
        string source
        string references
        string academicNotes
        string images
        string audio
        int strokeCount
        datetime createdAt
        datetime updatedAt
        string createdBy FK
        string updatedBy FK
        string status
    }
    
    Category {
        string id PK
        string name
        string description
        string parentId FK
        int sortOrder
        datetime createdAt
    }
    
    Suggestion {
        string id PK
        string type
        string termId FK
        string termData
        string reason
        string status
        string submittedBy FK
        string reviewedBy FK
        datetime reviewedAt
        string reviewNotes
        datetime createdAt
    }
    
    AuditLog {
        string id PK
        string userId FK
        string action
        string resourceType
        string resourceId
        string changes
        string ipAddress
        datetime createdAt
    }
    
    File {
        string id PK
        string filename
        string originalName
        string mimeType
        long size
        string path
        string uploadedBy FK
        datetime uploadedAt
    }

    User ||--o{ BuddhistTerm : creates
    User ||--o{ Suggestion : submits
    User ||--o{ Suggestion : reviews
    User ||--o{ AuditLog : generates
    User ||--o{ File : uploads
    BuddhistTerm }o--|| Category : belongs_to
    BuddhistTerm ||--o{ Suggestion : has
```

### 4.2 數據表結構

#### 用戶表 (users)
```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('viewer', 'corrector', 'editor', 'admin') DEFAULT 'viewer',
    permissions JSON,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_role (role)
);
```

#### 詞條表 (buddhist_terms)
```sql
CREATE TABLE buddhist_terms (
    id VARCHAR(36) PRIMARY KEY,
    term VARCHAR(100) NOT NULL,
    category_id VARCHAR(36),
    pinyin VARCHAR(200),
    sanskrit VARCHAR(200),
    pali VARCHAR(200),
    tibetan VARCHAR(200),
    chinese_meaning TEXT NOT NULL,
    english_meaning TEXT,
    tibetan_meaning TEXT,
    source VARCHAR(500),
    references JSON,
    academic_notes TEXT,
    images JSON,
    audio JSON,
    stroke_count INT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(36),
    updated_by VARCHAR(36),
    FULLTEXT idx_term_search (term, chinese_meaning, english_meaning),
    INDEX idx_category (category_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);
```

#### 分類表 (categories)
```sql
CREATE TABLE categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    description TEXT,
    parent_id VARCHAR(36),
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_parent (parent_id),
    INDEX idx_sort_order (sort_order),
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);
```

## 5. 安全設計

### 5.1 身份認證
- **JWT令牌**：訪問令牌 + 刷新令牌
- **令牌有效期**：訪問令牌2小時，刷新令牌7天
- **令牌撤銷**：支援黑名單機制

### 5.2 授權控制
- **RBAC模型**：基於角色的訪問控制
- **資源級別權限**：細粒度的資源訪問控制
- **API級別權限**：每個API端點都有對應的權限要求

### 5.3 數據安全
- **密碼加密**：bcrypt加密存儲
- **敏感數據脫敏**：返回前端的敏感數據進行脫敏處理
- **SQL注入防護**：使用ORM和參數化查詢
- **XSS防護**：輸入驗證和輸出編碼

### 5.4 審計日誌
- **操作日誌**：記錄所有關鍵操作
- **登錄日誌**：記錄用戶登錄信息
- **錯誤日誌**：記錄系統錯誤和異常

## 6. 性能優化

### 6.1 數據庫優化
- **索引優化**：為常用查詢字段建立索引
- **查詢優化**：避免N+1查詢問題
- **分頁優化**：使用游標分頁替代OFFSET分頁
- **連接池**：使用數據庫連接池

### 6.2 緩存策略
- **Redis緩存**：緩存熱門搜索結果
- **HTTP緩存**：使用ETag和Last-Modified
- **應用層緩存**：緩存常用數據

### 6.3 前端優化
- **代碼分割**：按路由進行代碼分割
- **懶加載**：圖片和組件懶加載
- **虛擬滾動**：長列表使用虛擬滾動
- **圖片優化**：使用WebP格式和適當壓縮

## 7. 監控和日誌

### 7.1 應用監控
- **性能監控**：API響應時間、錯誤率
- **業務監控**：關鍵業務指標
- **健康檢查**：系統健康狀態檢查

### 7.2 日誌管理
- **結構化日誌**：JSON格式的日誌
- **日誌分級**：ERROR、WARN、INFO、DEBUG
- **日誌聚合**：使用ELK堆棧或類似方案

## 8. 部署架構

### 8.1 容器化部署
```dockerfile
# 前端Dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```dockerfile
# 後端Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### 8.2 Docker Compose配置
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    environment:
      - NGINX_HOST=localhost
      - NGINX_PORT=80

  backend:
    build: ./api
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=sqlite:./data/buddhism_dict.db
      - JWT_SECRET=${JWT_SECRET}
      - JWT_EXPIRES_IN=2h
    volumes:
      - ./data:/app/data
      - ./uploads:/app/uploads
    depends_on:
      - redis

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

## 9. 開發環境配置

### 9.1 開發工具配置
- **ESLint**：代碼質量檢查
- **Prettier**：代碼格式化
- **TypeScript**：類型檢查
- **Husky**：Git鉤子
- **lint-staged**：暫存區代碼檢查

### 9.2 環境變量
```bash
# 開發環境
NODE_ENV=development
PORT=3000
DATABASE_URL=sqlite:./dev.db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=2h
CORS_ORIGIN=http://localhost:5173

# 生產環境
NODE_ENV=production
PORT=3000
DATABASE_URL=mysql://user:pass@localhost:3306/buddhism_dict
JWT_SECRET=your-production-secret
JWT_EXPIRES_IN=2h
CORS_ORIGIN=https://your-domain.com
```

這個技術架構文檔提供了完整的系統設計方案，涵蓋了從前端到後端、從數據庫到部署的各個方面，確保系統的可擴展性、可維護性和高性能。