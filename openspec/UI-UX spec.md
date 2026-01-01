# 佛學詞典系統 UI/UX 規範

## 設計原則

### 1. 文化適配性
- **設計風格**：體現佛學文化特色，簡約典雅
- **色彩選擇**：使用禪意色調，避免過於鮮艷的色彩
- **字體選擇**：優先考慮清晰易讀的中文字體
- **圖標設計**：使用溫和、自然的圖標風格

### 2. 用戶體驗優先
- **易用性**：降低學習成本，直觀操作
- **無障礙設計**：符合 WCAG 2.1 AA 標準
- **響應式設計**：全面支援桌面、平板、手機裝置
- **載入效率**：頁面載入時間控制在 3 秒內

### 3. 內容可讀性
- **文字排版**：適當的行高、字距和字型大小
- **對比度**：確保文字與背景有足夠的對比度
- **層次結構**：清晰的資訊層級，方便快速瀏覽

## 色彩系統

### 主要色彩
- **主色調**：`#8B4513`（禪棕色）
- **輔助色**：`#D2B48C`（淺棕色）
- **強調色**：`#CD853F`（橙棕色）
- **背景色**：`#F5F5F5`（淺灰白）

### 功能色彩
- **成功**：`#28A745`（綠色）
- **警告**：`#FFC107`（黃色）
- **錯誤**：`#DC3545`（紅色）
- **資訊**：`#17A2B8`（藍色）

### 文字色彩
- **主要文字**：`#2C3E50`（深藍灰）
- **次要文字**：`#7F8C8D`（中灰）
- **提示文字**：`#95A5A6`（淺灰）
- **反白文字**：`#FFFFFF`（白色）

## 字體系統

### 字體選擇
- **主要字體**："Microsoft YaHei", "微軟雅黑", "PingFang SC", sans-serif
- **代碼字體**："Monaco", "Menlo", "Consolas", "Courier New", monospace

### 字體大小（桌面）
- **超大標題**：32px / 2rem
- **大標題**：24px / 1.5rem
- **標題**：20px / 1.25rem
- **副標題**：18px / 1.125rem
- **正文**：16px / 1rem
- **小字**：14px / 0.875rem
- **註解**：12px / 0.75rem

### 字體大小（行動裝置）
- **響應式調整**：使用相對單位（rem）確保適應性
- **最小字體**：確保不小於 12px

## 間距系統

### 基礎間距
- **基礎單位**：8px
- **小間距**：4px / 8px
- **中間距**：16px / 24px
- **大間距**：32px / 48px
- **超大間距**：64px / 96px

### 布局間距
- **容器內邊距**：24px
- **組件間距**：16px
- **元素間距**：8px
- **緊密間距**：4px

## 角色權限系統

### 使用者角色定義

#### 瀏覽者（Viewer）
- **權限等級**：Level 1
- **主要功能**：
  - 詞條查詢和瀏覽
  - 提交新詞條建議（需要審核）
  - 查看詞條歷史版本
- **UI 限制**：
  - 隱藏編輯和刪除按鈕
  - 新增按鈕顯示為「提交建議」
  - 只能查看已審核通過的內容

#### 校正者（Corrector）
- **權限等級**：Level 2
- **主要功能**：
  - 所有瀏覽者功能
  - 提交詞條校正建議
  - 提交新詞條建議（需要審核）
  - 查看詞條修改歷史
- **UI 增強**：
  - 顯示校正建議按鈕
  - 新增按鈕顯示為「提交新詞條」
  - 可查看待審核的校正記錄

#### 編輯者（Editor）
- **權限等級**：Level 3
- **主要功能**：
  - 所有校正者功能
  - 直接編輯詞條內容
  - 審核和合併校正建議
  - 管理詞條狀態（發布/下架）
  - 新增詞條直接入庫
- **UI 特權**：
  - 顯示編輯和刪除按鈕
  - 新增按鈕顯示為「新增詞條」
  - 審核面板和操作工具

## 新增功能流程規範

### 瀏覽者新增流程
```typescript
interface ViewerAddFlow {
  step1: 'click_add_suggestion'  // 點擊「提交建議」
  step2: 'fill_form_data'       // 填寫詞條表單
  step3: 'submit_for_review'    // 提交審核
  step4: 'await_approval'       // 等待審核結果
  step5: 'notification_received' // 收到審核通知
}
```

### 校正者新增流程
```typescript
interface CorrectorAddFlow {
  step1: 'click_add_suggestion'  // 點擊「提交新詞條」
  step2: 'fill_form_with_validation' // 填寫表單（帶驗證）
  step3: 'optional_correction_notes' // 可選校正說明
  step4: 'submit_for_review'    // 提交審核
  step5: 'track_review_status'  // 追蹤審核狀態
}
```

### 編輯者新增流程
```typescript
interface EditorAddFlow {
  step1: 'click_add_term'       // 點擊「新增詞條」
  step2: 'fill_form_with_advanced_options' // 填寫表單（進階選項）
  step3: 'immediate_validation' // 立即驗證
  step4: 'direct_save_to_db'    // 直接存入資料庫
  step5: 'optional_publish'     // 可選發布操作
}
```

## 審核流程組件

### 審核面板組件
```typescript
interface ReviewPanelProps {
  suggestions: Suggestion[]     // 待審核建議列表
  onApprove: (suggestionId: string) => void
  onReject: (suggestionId: string, reason: string) => void
  onEdit: (suggestionId: string) => void
  showDetails: boolean
}
```

### 審核狀態標識
```typescript
interface ReviewStatusBadgeProps {
  status: 'pending' | 'approved' | 'rejected' | 'merged'
  size: 'sm' | 'md' | 'lg'
  showText: boolean
}
```

#### 審核狀態顏色
- **待審核**：`#FFC107`（黃色）
- **已通過**：`#28A745`（綠色）
- **已拒絕**：`#DC3545`（紅色）
- **已合併**：`#17A2B8`（藍色）

## 組件規範

### 按鈕組件
```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size: 'sm' | 'md' | 'lg'
  disabled: boolean
  loading: boolean
  children: React.ReactNode
  role?: 'viewer' | 'corrector' | 'editor' // 角色相關樣式
}
```

#### 按鈕尺寸
- **小按鈕**：高度 32px，內邊距 8px 16px
- **中按鈕**：高度 40px，內邊距 12px 20px
- **大按鈕**：高度 48px，內邊距 16px 24px

### 輸入框組件
```typescript
interface InputProps {
  type: 'text' | 'password' | 'email' | 'search' | 'number'
  size: 'sm' | 'md' | 'lg'
  disabled: boolean
  error: string
  placeholder: string
  validationLevel?: 'basic' | 'advanced' // 驗證等級
}
```

#### 輸入框尺寸
- **小輸入框**：高度 32px
- **中輸入框**：高度 40px
- **大輸入框**：高度 48px

### 搜索組件
```typescript
interface SearchProps {
  placeholder: string
  onSearch: (value: string) => void
  size: 'sm' | 'md' | 'lg'
  showAdvanced: boolean
  roleFilter?: 'viewer' | 'corrector' | 'editor' // 角色過濾
}
```

## 佈局規範

### 響應式斷點
- **手機**：< 768px
- **平板**：768px - 1024px
- **桌面**：> 1024px

### 網格系統
- **基礎網格**：12 列網格系統
- **邊距**：16px 網格邊距
- **最大寬度**：1200px 內容最大寬度

### 頁面佈局
```typescript
interface LayoutProps {
  header: React.ReactNode
  sidebar?: React.ReactNode
  main: React.ReactNode
  footer: React.ReactNode
  sidebarCollapsed: boolean
}
```

## 交互規範

### 動畫時長
- **快速動畫**：150ms
- **標準動畫**：300ms
- **慢速動畫**：500ms

### 懸停效果
- **按鈕懸停**：背景色加深 10%
- **卡片懸停**：輕微陰影提升
- **連結懸停**：文字顏色變化

### 載入狀態
- **骨架屏**：內容載入前的佔位效果
- **旋轉動畫**：操作進行中的視覺反饋
- **進度條**：長時間操作的進度顯示

## 無障礙設計

### 鍵盤導航
- **Tab 鍵**：可聚焦元素的順序導航
- **Enter/Space**：觸發主要操作
- **箭頭鍵**：列表和下拉選單導航
- **Esc 鍵**：關閉彈窗和下拉選單

### 屏幕閱讀器
- **語義化標籤**：正確使用 HTML5 語義標籤
- **ARIA 屬性**：必要的 ARIA 標籤和屬性
- **焦點管理**：正確的焦點順序和管理

### 對比度要求
- **正常文字**：對比度至少 4.5:1
- **大文字**：對比度至少 3:1
- **非文字元素**：對比度至少 3:1

## 組件庫規範

### 使用規範
- **組件引入**：按需引入，避免全量引入
- **樣式覆寫**：通過 CSS 變數進行主題定制
- **組件擴展**：通過組合而非繼承進行擴展

### 文件要求
- **API 文檔**：完整的組件 API 說明
- **示例代碼**：實際使用示例
- **最佳實踐**：組件使用的最佳實踐指南

## 角色權限界面設計

### 基於角色的界面差異

#### 瀏覽者界面
- **新增按鈕**：顯示為「提交建議」，樣式為次要按鈕
- **操作限制**：隱藏編輯和刪除功能
- **查看限制**：僅顯示已發布的詞條
- **表單驗證**：基礎驗證，提示信息簡潔

#### 校正者界面
- **新增按鈕**：顯示為「提交新詞條」，樣式為主要按鈕
- **操作增強**：顯示校正建議功能
- **查看權限**：可查看待審核的校正記錄
- **表單驗證**：進階驗證，包含格式檢查

#### 編輯者界面
- **新增按鈕**：顯示為「新增詞條」，樣式為強調按鈕
- **完整權限**：顯示所有編輯和管理功能
- **審核面板**：專用的審核操作界面
- **表單驗證**：完整驗證，包含邏輯檢查

### 審核流程界面

#### 審核列表組件
```typescript
interface ReviewListProps {
  items: ReviewItem[]
  onApprove: (itemId: string) => void
  onReject: (itemId: string, reason: string) => void
  onEdit: (itemId: string) => void
  showFilters: boolean
}
```

#### 審核詳情面板
```typescript
interface ReviewDetailProps {
  suggestion: Suggestion
  originalData?: TermData
  diffView: boolean
  onApprove: () => void
  onReject: (reason: string) => void
  onEdit: () => void
}
```

### 通知系統

#### 審核狀態通知
```typescript
interface ReviewNotificationProps {
  type: 'pending' | 'approved' | 'rejected'
  message: string
  timestamp: Date
  actionUrl?: string
  dismissable: boolean
}
```

## 響應式設計

### 移動優先
- **設計策略**：從移動端開始設計，逐步增強
- **內容優先**：確保核心內容在移動端優先顯示
- **觸控友好**：確保觸控目標不小於 44px

### 斷點處理
- **漸進增強**：在小屏幕上提供基礎功能，大屏幕上提供增強功能
- **內容重排**：根據屏幕尺寸重新排列內容佈局
- **圖片適配**：使用響應式圖片，提供不同尺寸的圖片源

## 性能優化

### 載入性能
- **代碼分割**：按路由進行代碼分割
- **圖片優化**：使用 WebP 格式，提供適當的壓縮
- **緩存策略**：合理的緩存策略提高重複訪問速度

### 渲染性能
- **虛擬化**：長列表使用虛擬滾動
- **懶加載**：圖片和組件懶加載
- **動畫優化**：使用 CSS 動畫而非 JS 動畫

## 開發工具

### 設計系統工具
- **Storybook**：組件開發和測試
- **Figma**：設計稿對接和規範管理
- **Chromatic**：視覺回歸測試

### 質量保證
- **ESLint**：代碼質量檢查
- **Prettier**：代碼格式化
- **Stylelint**：CSS 樣式檢查

## 版本管理

### 設計系統版本
- **語義化版本**：遵循 Semantic Versioning
- **變更日誌**：維護完整的變更日誌
- **向後兼容**：盡量保持向後兼容性

### 組件更新
- **棄用策略**：提供足夠的遷移時間
- **遷移指南**：提供詳細的遷移指南
- **測試覆蓋**：確保更新不會破壞現有功能

---

## 附錄

### A. 色彩對照表
| 用途 | 色彩值 | 使用場景 |
|------|--------|----------|
| 主要按鈕 | #8B4513 | 主要操作按鈕 |
| 次要按鈕 | #D2B48C | 次要操作按鈕 |
| 成功狀態 | #28A745 | 成功提示、完成狀態 |
| 警告狀態 | #FFC107 | 警告提示、需要注意 |

### B. 常用組件規格
| 組件 | 尺寸 | 使用場景 |
|------|------|----------|
| 搜索框 | 高度 40px | 主要搜索功能 |
| 導航項 | 高度 48px | 主要導航菜單 |
| 卡片 | 內邊距 16px | 內容展示容器 |

### C. 響應式斷點詳情
| 設備類型 | 寬度範圍 | 網格列數 |
|----------|---------|----------|
| 手機 | < 768px | 4 列 |
| 平板 | 768-1024px | 8 列 |
| 桌面 | > 1024px | 12 列 |

### D. 角色權限對照表
| 角色 | 新增功能 | 審核流程 | 資料庫操作 | UI 差異 |
|------|----------|----------|------------|----------|
| 瀏覽者 | 提交建議 | 需要審核 | 僅查看 | 限制最多 |
| 校正者 | 提交新詞條 | 需要審核 | 查看+建議 | 中等限制 |
| 編輯者 | 直接新增 | 自行審核 | 完整操作 | 無限制 |

### E. 審核狀態流程
| 狀態 | 顏色 | 含義 | 操作權限 |
|------|------|------|----------|
| 待審核 | #FFC107 | 已提交等待審核 | 僅編輯者可操作 |
| 已通過 | #28A745 | 審核通過待合併 | 編輯者可合併 |
| 已拒絕 | #DC3545 | 審核未通過 | 提交者可重新提交 |
| 已合併 | #17A2B8 | 已合併到主資料庫 | 僅查看歷史 |