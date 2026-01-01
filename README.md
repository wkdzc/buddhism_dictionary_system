# 佛學詞典 CRUD 系統

## 專案簡介

基於《佛學常見詞彙(竺摩法師鑑定 陳義孝居士編)》建構的佛學詞語查詢與編輯系統，提供完整的 CRUD 功能，支援多條件搜尋、分類篩選、索引詞(首字)篩選，以及直接編輯和校正兩種編輯模式。

**資料來源**: 佛學常見詞彙(竺摩法師鑑定 陳義孝居士編)，見福智官網

**詞彙總數**: 5,777 個佛學詞彙

## 專案結構

```text
buddhism_crud_system/
├── frontend/                    # 前端應用 (React 18 + TypeScript + Vite)
│   ├── src/
│   │   ├── components/         # React 元件
│   │   ├── pages/             # 頁面組件
│   │   ├── stores/            # Zustand 狀態管理
│   │   ├── services/          # API 呼叫服務
│   │   └── types/             # TypeScript 類型定義
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/                     # Python 後端 (FastAPI, 主要使用)
│   ├── main.py                  # FastAPI 主程式
│   ├── app/                     # 應用模組
│   │   ├── models/             # SQLAlchemy 模型
│   │   └── ...
│   ├── data/                    # SQLite 資料庫
│   └── requirements.txt
├── api/                         # Node.js 後端 (Express + TypeScript, 備選)
│   ├── server.mjs               # 應用主程式 (ES Module)
│   ├── app.ts                   # TypeScript 版本
│   ├── controllers/             # 控制器層
│   ├── services/                # 業務邏輯層
│   ├── entities/                # TypeORM 實體
│   ├── middleware/              # 中介層
│   └── package.json
├── data/                        # 共用資料目錄
├── openspec/                    # 專案規格文檔
└── README.md                    # 本檔案
```

## 技術棧

### 前端技術

- **框架**: React 18 + TypeScript + Vite
- **樣式**: Tailwind CSS
- **UI 元件**: Lucide Icons；可選 shadcn/ui primitives
- **狀態管理**: Zustand（首選）
- **回應式設計**: RWD（支援行動裝置）

### 後端技術

**主要後端 (Python FastAPI)**:

- **框架**: FastAPI + Python 3.14
- **ORM**: SQLAlchemy
- **資料庫**: SQLite
- **驗證**: Pydantic
- **API 文件**: Swagger UI (自動生成)
- **CORS**: 支援跨域請求

**備選後端 (Node.js)**:

- **框架**: Express + TypeScript
- **ORM**: TypeORM
- **認證**: JWT + RBAC

### 資料庫

- **開發階段**: SQLite（單檔、易部署）
- **生產環境**: MySQL（可擴展）
- **資料匯入**: 提供 CSV 匯入腳本

### 部署與基礎設施

- **容器化**: Docker
- **Web 伺服器**: Nginx（反向代理）
- **進程管理**: PM2（Node.js）
- **資料庫部署**: SQLite 檔案或 MySQL 伺服器（依規模）

## 快速開始

### 環境需求

- Node.js 18+
- npm 或 yarn
- Git

### 1. 後端設定 (Python FastAPI - 推薦)

此為專案主要後端，使用 FastAPI 框架。

```bash
# 進入後端目錄
cd backend

# 安裝依賴 (如果尚未安裝)
python -m pip install fastapi uvicorn[standard] sqlalchemy pydantic python-dotenv

# 啟動伺服器
python -m uvicorn main:app --reload --port 8000
# 服務在 http://localhost:8000 啟動
```

**重要端點：**

- 健康檢查：`GET http://localhost:8000/api/health`
- API 文檔：<http://localhost:8000/api/docs> (Swagger UI)
- 詞彙列表：`GET http://localhost:8000/api/terms`

### 1-1. 後端設定 (Node.js - 備選)

此為 Node.js + Express 版本的後端。

```bash
# 進入目錄
cd api

# 安裝依賴
npm install

# 安裝缺少的依賴
npm install jsonwebtoken

# (可選)建立 .env
echo "JWT_SECRET=your-secret-key" > .env
echo "DATABASE_URL=../data/buddhism_dict.db" >> .env
echo "JWT_EXPIRES_IN=2h" >> .env

# 啟動伺服器
npm start
# 服務在 http://localhost:3006 啟動
```

**注意**: 如果使用 Node.js 後端，需要修改前端配置：

- `frontend/vite.config.ts`: 將代理目標改為 `http://localhost:3006`
- `frontend/src/api/client.ts`: 將 API_BASE_URL 改為對應端口

### 2. 前端設定

```bash
# 進入前端目錄
cd frontend

# 安裝 Node.js 依賴
npm install

# 啟動開發伺服器
npm run dev
```

前端應用將在 `http://localhost:5173` 啟動（Vite 預設端口）

**前端配置說明：**

- Vite 代理設定：`/api/*` 請求會被代理到 `http://localhost:8000`
- 如需切換後端，請修改 `vite.config.ts` 中的 `target` 設定

### 3. 使用者認證設定

系統採用三級權限系統：

- **瀏覽者（Viewer）**: 完整查詢功能，可提交新詞條建議
- **校正者（Corrector）**: 瀏覽者功能 + 校正建議
- **編輯者（Editor）**: 校正者功能 + 直接編輯 + 審核管理

預設管理員帳號可在初始化時設定，或透過資料庫直接建立。

## 功能特色

### 📚 詞彙查詢與瀏覽

- ✅ **多關鍵詞搜尋**: 支援空格、逗號、換行分隔多個詞彙同時搜尋
- ✅ **分類篩選**: 下拉選單選擇佛學詞彙分類
- ✅ **索引詞(首字)篩選**: 依詞彙首字快速定位
- ✅ **分頁瀏覽**: 每頁 9 個詞彙，支援上下頁切換
- ✅ **詞彙卡片**: 清晰顯示詞彙、索引、分類、解釋預覽
- ✅ **詳情查看**: 完整顯示詞彙資訊、拼音、解釋、來源、時間戳

### ✏️ 詞彙編輯功能

- ✅ **雙模式編輯**:
  - **查看模式**: 點擊「查看詳情」，編輯和刪除按鈕禁用
  - **編輯模式**: 點擊「校正」，直接進入可編輯狀態
- ✅ **即時編輯**: 所有欄位可直接修改（詞彙名稱、索引詞、分類、拼音、解釋、來源）
- ✅ **分類下拉選單**: 從現有分類中選擇，確保一致性
- ✅ **表單驗證**: 必填欄位檢查，防止無效數據
- ✅ **取消功能**: 一鍵恢復原始數據
- ✅ **自動刷新**: 保存後自動更新列表

### 🗑️ 詞彙刪除功能

- ✅ **雙入口刪除**:
  - 列表卡片直接刪除（瀏覽器確認對話框）
  - 詳情頁刪除（自定義確認對話框）
- ✅ **安全確認**: 顯示詞彙名稱，防止誤刪
- ✅ **權限控制**: 僅管理員/編輯者可見刪除按鈕
- ✅ **即時反饋**: 刪除後立即刷新列表

### 🎨 使用者體驗

- ✅ **響應式設計**: 支援桌面和移動設備
- ✅ **載入狀態**: 所有操作顯示載入動畫
- ✅ **錯誤處理**: 友好的錯誤提示
- ✅ **即時搜尋**: Enter 鍵快速搜尋
- ✅ **篩選標籤**: 顯示當前活動的搜尋條件
- ✅ **清除功能**: 一鍵清除所有篩選

### 🛠️ 技術特性

- ✅ **RESTful API**: 標準化的 API 設計
- ✅ **自動 API 文檔**: Swagger UI (<http://localhost:8000/api/docs>)
- ✅ **資料驗證**: Pydantic 模型驗證
- ✅ **CORS 支援**: 跨域請求處理
- ✅ **熱更新**: Vite HMR + Uvicorn reload
- ✅ **TypeScript**: 完整的類型安全
- ✅ **React Hooks**: 現代化的狀態管理

## API 端點

### 詞彙管理

- `GET /api/terms` - 取得詞彙列表 (支援搜尋、分類、索引詞、分頁)
- `GET /api/terms/{id}` - 取得特定詞彙
- `POST /api/terms` - 建立新詞彙（需具備 editor/admin 權限）
- `PUT /api/terms/{id}` - 更新詞彙（需具備 editor/admin 權限）
- `DELETE /api/terms/{id}` - 刪除詞彙（需具備 editor/admin 權限）

### 搜尋與篩選

- `GET /api/categories` - 取得所有分類列表
- `GET /api/index-words` - 取得所有索引詞(首字)列表
- `GET /api/statistics` - 取得統計資訊
- `GET /api/health` - 健康檢查

### 查詢參數

**GET /api/terms 支援的參數**:

- `search`: 搜尋關鍵詞 (支援多關鍵詞，空格分隔)
- `category`: 分類篩選
- `index_word`: 索引詞(首字)篩選
- `skip`: 跳過筆數 (分頁)
- `limit`: 每頁筆數 (預設 9)

**範例**:

```bash
# 搜尋多個詞彙
GET /api/terms?search=一明%20一空&limit=9

# 分類篩選
GET /api/terms?category=佛教基本教義&limit=9

# 索引詞篩選
GET /api/terms?index_word=一&limit=9

# 組合篩選
GET /api/terms?category=佛教基本教義&index_word=一&skip=0&limit=9
```

- `GET /search?q=keyword` - 基本搜尋
- `POST /search/advanced` - 進階搜尋（多條件）

### 系統

- `GET /health` - 健康檢查

### 系統管理

- `GET /api/health` - 健康檢查
- `GET /api/users` - 用戶管理 (需管理員權限)
- `PUT /api/users/{id}/role` - 更新用戶角色 (需管理員權限)

### 資料匯入與匯出

- `POST /api/import/csv` - 匯入 CSV 資料 (需管理員權限)
- `GET /api/export/csv` - 匯出 CSV 資料

## 資料庫結構

### 核心資料表

```sql
-- 佛學詞彙主表
CREATE TABLE buddhist_terms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term VARCHAR(100) NOT NULL,           -- 分詞
    index_word VARCHAR(50) NOT NULL,      -- 索引單詞
    explanation TEXT,                     -- 解釋
    pinyin VARCHAR(100),                  -- 拼音
    category VARCHAR(50),                 -- 分類
    stroke_count INTEGER,                 -- 首字筆畫數
    source TEXT,                          -- 來源
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER,                   -- 建立者 ID
    updated_by INTEGER,                   -- 更新者 ID
    UNIQUE(term, index_word)
);

-- 使用者帳號表
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('viewer', 'corrector', 'editor', 'admin') DEFAULT 'viewer',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- 校正建議表
CREATE TABLE correction_suggestions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term_id INTEGER NOT NULL,
    suggested_by INTEGER NOT NULL,
    field_type ENUM('term', 'index_word', 'explanation', 'category'),
    old_value TEXT,
    new_value TEXT NOT NULL,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    reviewed_by INTEGER,
    reviewed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (term_id) REFERENCES buddhist_terms(id),
    FOREIGN KEY (suggested_by) REFERENCES users(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);

-- 新增詞條建議表
CREATE TABLE term_suggestions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term VARCHAR(100) NOT NULL,
    index_word VARCHAR(50) NOT NULL,
    explanation TEXT,
    category VARCHAR(50),
    suggested_by INTEGER NOT NULL,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    reviewed_by INTEGER,
    reviewed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (suggested_by) REFERENCES users(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);

-- 操作日誌表
CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INTEGER,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## CSV 資料格式

系統支援匯入包含以下欄位的 CSV 檔案：

- **分詞**: 完整的詞彙短語
- **索引單詞**: 主要索引字詞  
- **解釋**: 詳細的詞彙解釋

範例：

```csv
分詞,索引單詞,解釋
一地,一,（喻）佛性好像一塊土地...
一明,一,一個咒語...
```

## 開發指南

### 程式碼風格

- **語言**: 中文註解，英文變數命名
- **格式規範**: ESLint + Prettier；TypeScript `tsc --noEmit` 檢查
- **命名慣例**:
  - 變數/函數：camelCase
  - 類別/React 元件：PascalCase
  - 資料庫表格/欄位：snake_case
  - 常數：UPPER_SNAKE_CASE

### 架構模式

- **前端**: React SPA；依 `components/`, `pages/`, `stores/`, `services/` 分層；API 呼叫封裝於服務層
- **後端**: Express 路由 → Controller → Service → Entity/Repository；中間件負責認證、驗證與日誌
- **資料庫**: TypeORM Entity 抽象，支援 SQLite 與 MySQL 無縫切換
- **認證**: JWT + RBAC（Viewer/Corrector/Editor）

### 新增 API 端點（Node/Express）

1. 在 `api/controllers/` 新增控制器或擴充 `TermController`
2. 於 `api/app.ts` 註冊路由（或加入至 `termRoutes` 集合）
3. 在 `frontend/src/services/` 新增對應 API 呼叫封裝

### 資料庫匯入/同步（TypeORM）

```bash
# 透過 TypeScript 腳本匯入 CSV 至 SQLite
npx ts-node api/scripts/import_dict.ts

# 在開發環境同步實體到資料庫
npx ts-node api/scripts/sync_db.ts
```

### Git 工作流程

專案採用 Git Flow 分支策略：

- `main`: 生產版本
- `develop`: 開發主分支  
- `feature/*`: 功能分支
- `hotfix/*`: 緊急修復

提交規範遵循 Conventional Commits：

- `feat`: 新功能
- `fix`: 錯誤修復
- `docs`: 文檔更新
- `style`: 程式碼格式調整
- `refactor`: 程式碼重構
- `test`: 測試相關
- `chore`: 建構過程或輔助工具的變動

## 測試

```bash
# 前端測試（建議）
cd frontend
npm test  # 視測試框架設定（Vitest/Jest）

# 後端測試（建議）
cd api
# 使用 Jest + supertest 建立並執行測試（依專案腳本設定）
```

測試覆蓋率目標：80%+

## 部署

### 生產環境設定

1. **環境變數設定**:

   ```bash
   # 資料庫配置（預設 SQLite 檔案路徑）
   DATABASE_URL=./data/buddhism_dict.db

   # JWT 配置
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d

   # 應用程式配置
   NODE_ENV=production
   PORT=3000

   # 日誌配置
   LOG_LEVEL=info
   ```

2. **資料庫遷移至 MySQL**:

   ```bash
   # 修改 TypeORM 配置檔案
   # 執行生產環境遷移
   npm run migration:run
   ```

3. **Docker 部署**:

   ```bash
   # 建構 Docker 映像
   docker build -t buddhism-dictionary .
   
   # 使用 Docker Compose 部署
   docker-compose up -d
   ```

4. **PM2 進程管理**:

   ```bash
   # 安裝 PM2
   npm install -g pm2
   
   # 啟動應用程式
   pm2 start ecosystem.config.js
   
   # 監控應用程式
   pm2 monit
   ```

### 監控與日誌

- **應用監控**: 可選 Sentry 錯誤追蹤
- **效能監控**: 基礎的效能指標收集
- **日誌管理**: Winston 結構化日誌，支援多種輸出格式
- **健康檢查**: `/health` 端點提供應用程式狀態檢查

## 專案優先級

### 第一階段（MVP）

1. ✅ SQLite 建置與 CSV 匯入腳本（字典資料）
2. ✅ 基礎查詢 API 與前端列表/詳情
3. ✅ 簡單的使用者介面（搜尋、分頁、詳情）

### 第二階段

1. 🚧 筆畫分類查詢與索引單字查詢
2. 🚧 使用者認證（JWT）與權限控管（RBAC）
3. 🚧 Swagger API 文件與健康檢查端點

### 第三階段

1. 📋 編輯與校正工作流（審核/合併）
2. 📋 管理後台（角色/用戶/分類管理）
3. 📋 進階搜尋功能（多條件、全文、排序）

### 第四階段

1. 📋 效能優化與部署（Docker/Nginx/PM2）
2. 📋 監控與日誌系統
3. 📋 文件與使用手冊

## 授權

本專案僅供學術研究和教育用途。

## 貢獻

歡迎提交 Issue 和 Pull Request 來改善這個專案。請遵循：

1. 程式碼風格指南
2. 提交訊息規範
3. 測試覆蓋率要求
4. 文檔更新要求

## 聯絡資訊

如有問題或建議，請透過 GitHub Issues 聯繫。
