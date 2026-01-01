# Project Context

## Purpose
提供一套佛學詞彙 CRUD 與審核系統，讓使用者可快速查詢詞條、瀏覽筆畫與索引分類，並由具備權限者維護、審核與匯出詞條內容，確保《佛學分詞詞庫csv.csv》資料具備可靠、可追溯的更新流程。

## Tech Stack
- 前端：React 18 + TypeScript + Vite、Tailwind CSS、shadcn/ui primitives、Zustand/Pinia 狀態、React Router
- 後端：Node.js 22 + Express、TypeScript、TypeORM、SQLite (dev) / MySQL (scale)
- 共同：ESLint + Prettier、tsc --noEmit 檢查、Axios、Joi 驗證、Winston 日誌、Swagger (swagger-jsdoc + swagger-ui-express)

## Project Conventions

### Code Style
- TypeScript/JavaScript 全面啟用 ESLint（`eslint.config.js`）與 Prettier，保持 2-space 縮排、分號省略。
- 命名：camelCase 函式與變數、PascalCase React 元件/類別、UPPER_SNAKE_CASE 常數、資料表/欄位 snake_case。
- React 組件使用函式元件 + hooks，樣式採 Tailwind utility class；共享 UI 元件置於 `src/components/common`。
- 後端遵守 TypeORM entity + DTO 分離，controller 僅負責請求/回應，業務邏輯放在 service。

### Architecture Patterns
- 前端：Vite SPA，依 `components/`, `pages/`, `stores/`, `services/` 分層；Zustand 負責 session 與詞條快取；API 包裝在 `src/services/api.ts`。
- 後端：Express + TypeORM 三層 (route → controller → service → entity/repository)；`middleware` 處理認證、驗證與日誌；`api/server.ts` 為入口。
- 資料儲存：SQLite/TypeORM 單檔 DB，預留 MySQL 連線設定於 `api/config/database.ts`；審核與詞條有獨立 entity（`Suggestion`, `AuditLog`）。
- 認證：JWT + Passport、RBAC (Viewer/Corrector/Editor)；`middleware/auth.ts` 判斷權限。

### Testing Strategy
- 目標：80% 以上關鍵模組涵蓋率；優先針對詞條 CRUD service、字典搜尋邏輯、審核流程撰寫 Jest 單元測試。
- 前端採 Vitest/Jest + React Testing Library 覆蓋 hooks、表單驗證、搜尋 UI。
- 後端採 Jest + supertest 驗證 API；資料層使用 SQLite in-memory。
- 重要流程（匯出、審核、批次匯入）需提供端到端腳本或 Postman collection。

### Git Workflow
- Git Flow：`main`（可部署）、`develop`（預設分支）、`feature/*`（需求）、`hotfix/*`（緊急修復）。
- Commit 使用 Conventional Commits（feat/fix/docs/style/refactor/test/chore），一項變更一筆 commit，必要時附 issue/tag。
- PR 需描述影響範圍與測試結果，要求至少 1 位 reviewer。

## Domain Context
- 資料來源為佛學詞彙 CSV，每筆含詞條、拆字索引、解釋、筆畫等欄位；搜尋需支援中文模糊、筆畫及首字索引。
- 角色：Viewer 可查詢與提交建議、Corrector 能檢視待審核、Editor 可直接編輯與核准；所有新增/修改必須留下審核記錄。
- 匯出：需將清洗後詞庫輸出 PDF/CSV 供校對；`public` 可能存放共用字典資源。

## Important Constraints
- 查詢 API 回應需 <1 秒（10k 條左右資料集），UI 需 RWD 並完整支援繁體中文輸入顯示。
- 不得遺失原始詞條資料，所有編輯要記錄在 `AuditLog`；匯入/匯出需可追溯版本。
- 必須支援 RBAC、登入保護管理端；資料庫每日備份，提供 SQLite → MySQL 遷移腳本。

## External Dependencies
- 筆畫/中文字典：可使用 cjkvi-ids、Unihan 或公開 API 校驗筆畫數。
- 錯誤追蹤：建議串接 Sentry；記錄集中於 Winston + （未來）ELK。
- CI/CD：建議使用 GitHub Actions 進行 lint/test/build；部署至 Vercel（前端）+ Render/自託管 Node（後端）。
