# 佛學分詞詞庫系統專案上下文

## 專案目標
建構一個基於《佛學分詞詞庫csv.csv》的佛學詞語查詢與編輯系統，提供使用者快速檢索佛學詞彙的解釋，並允許經授權的使用者進行解釋內容的編輯。支援筆畫分類查詢、索引單字查詢，以及用戶參與的校正功能。

## 技術棧

### 前端技術
- 框架：React 18 + TypeScript + Vite
- 樣式：Tailwind CSS
- UI 元件：Lucide Icons；可選 shadcn/ui primitives
- 狀態管理：Zustand（首選）
- 回應式設計：RWD（支援行動裝置）

### 後端技術
- 框架：Node.js + Express + TypeScript
- ORM：TypeORM（SQLite 開發 / MySQL 擴充）
- 認證機制：JWT + RBAC（Viewer/Corrector/Editor）
- 驗證：Joi 請求驗證
- 日誌：Winston 結構化日誌
- API 文件：Swagger（swagger-jsdoc + swagger-ui-express）

### 資料庫
- 開發階段：SQLite（單檔、易部署）
- 生產環境：MySQL（可擴展）
- 資料匯入：提供 CSV 匯入腳本

### 部署與基礎設施
- 容器化：Docker
- Web 伺服器：Nginx（反向代理）
- 進程管理：PM2（Node.js）
- 資料庫部署：SQLite 檔案或 MySQL 伺服器（依規模）

## 專案慣例

### 程式碼風格
- 語言：中文註解，英文變數命名
- 格式規範：ESLint + Prettier；TypeScript `tsc --noEmit` 檢查
- 命名慣例：
  - 變數/函數：camelCase
  - 類別/React 元件：PascalCase
  - 資料庫表格/欄位：snake_case
  - 常數：UPPER_SNAKE_CASE

### 架構模式
- 前端：React SPA；依 `components/`, `pages/`, `stores/`, `services/` 分層；API 呼叫封裝於服務層
- 後端：Express 路由 → Controller → Service → Entity/Repository；中間件負責認證、驗證與日誌
- 資料庫：TypeORM Entity 抽象，支援 SQLite 與 MySQL 無縫切換
- 認證：JWT + RBAC（Viewer/Corrector/Editor）

### 測試策略
- 單元測試：前端採 Vitest/Jest；後端採 Jest + supertest
- 整合測試：API 端點與資料層測試（SQLite in-memory）
- UI 測試：Cypress 或 Playwright（可選）
- 測試覆蓋率：目標 80%+ 覆蓋率

### Git 工作流程
- 分支策略：Git Flow
  - `main`：生產版本
  - `develop`：開發主分支
  - `feature/*`：功能分支
  - `hotfix/*`：緊急修復
- 提交規範：Conventional Commits（feat/fix/docs/style/refactor/test/chore）

## 領域上下文

### 佛學詞典特性
- 資料來源：基於《佛學分詞詞庫csv.csv》
- 詞條結構：分詞、索引單詞、解釋
- 查詢方式：基本查詢、模糊查詢、筆畫分類、索引單字查詢
- 中文處理：支援 Unicode 和中文筆畫計算

### 使用者角色權限系統

#### 瀏覽者（Viewer） - Level 1
- 核心功能：完整查詢和瀏覽功能
- 新增權限：可提交新詞條建議（需審核）
- 限制：隱藏編輯、刪除、直接新增按鈕

#### 校正者（Corrector） - Level 2
- 核心功能：瀏覽者所有功能 + 校正建議 + 提交新詞條建議
- 審核流程：所有新增建議需經編輯者審核
- 特殊功能：可查看待審核的校正記錄

#### 編輯者（Editor） - Level 3
- 核心功能：校正者所有功能 + 直接編輯 + 審核管理
- 審核權限：審核和合併所有校正建議
- 新增權限：可新增詞條直接存入資料庫

#### 新增與審核流程
- 三級用戶均可新增：瀏覽者、校正者、編輯者都能提交新增建議
- 兩級審核：所有新增建議需經編輯者審核後才能發布
- 狀態管理：待審核 → 已通過 → 已合併 / 已拒絕

### 資料特點
- 資料規模：約 688KB 原始資料
- 查詢密集：主要為讀取操作，寫入頻率較低
- 筆畫計算：需預先計算每個分詞的首字筆畫數

## 重要限制

### 技術限制
- 瀏覽器相容性：必須支援 Chrome、Firefox、Safari、Edge
- 響應時間：查詢結果應在 1 秒內回應
- 行動裝置：必須支援響應式設計
- 中文支援：完整支援繁體中文顯示和輸入

### 業務限制
- 資料安全性：確保原始資料不被非授權者竄改
- 編輯審核：所有校正建議需經編輯者審核
- 版本控制：記錄所有編輯歷史（審計日誌）
- 資料備份：定期備份資料庫

### 部署限制
- 初期部署：優先考慮 SQLite 簡化部署流程
- 擴展性：預留 MySQL 遷移路徑
- 成本控制：初期選擇低成本部署方案

## 外部依賴

### 第三方服務
- 筆畫資料庫：使用開源筆畫資料庫（cjkvi-ids、Unihan）
- 中文字典：可能需要外部中文字典 API 進行筆畫驗證

### 開發工具
- 版本控制：Git
- 套件管理：npm（前端/後端 Node）
- 容器化：Docker 和 Docker Compose
- 持續整合：可選 GitHub Actions 或 GitLab CI

### 監控與日誌
- 應用監控：可選 Sentry 錯誤追蹤
- 效能監控：基礎的效能指標收集
- 日誌管理：Winston 結構化日誌

## 開發優先級

### 第一階段（MVP）
1. SQLite 建置與 CSV 匯入腳本（字典資料）
2. 基礎查詢 API 與前端列表/詳情
3. 簡單的使用者介面（搜尋、分頁、詳情）

### 第二階段
1. 筆畫分類查詢與索引單字查詢
2. 使用者認證（JWT）與權限控管（RBAC）
3. Swagger API 文件與健康檢查端點

### 第三階段
1. 編輯與校正工作流（審核/合併）
2. 管理後台（角色/用戶/分類管理）
3. 進階搜尋功能（多條件、全文、排序）

### 第四階段
1. 效能優化與部署（Docker/Nginx/PM2）
2. 監控與日誌系統
3. 文件與使用手冊
