export interface BuddhistTerm {
  id: string
  term: string
  category: string
  categoryId: string
  pinyin?: string
  sanskrit?: string
  pali?: string
  tibetan?: string
  chineseMeaning: string
  englishMeaning?: string
  tibetanMeaning?: string
  source?: string
  references?: string[]
  academicNotes?: string
  images?: string[]
  audio?: string[]
  strokeCount?: number
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  status: 'active' | 'inactive'
}

export interface Category {
  id: string
  name: string
  description?: string
  parentId?: string
  sortOrder: number
  createdAt: string
}

export interface SearchFilters {
  keyword?: string
  categories?: string[]
  language?: 'chinese' | 'english' | 'tibetan'
  source?: string
  dateRange?: {
    start: string
    end: string
  }
  strokeCount?: {
    min: number
    max: number
  }
}

export interface SearchResult {
  terms: BuddhistTerm[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface Suggestion {
  id: string
  type: 'new' | 'correction'
  termId?: string
  termData: BuddhistTerm
  reason?: string
  status: 'pending' | 'approved' | 'rejected' | 'merged'
  submittedBy: string
  reviewedBy?: string
  reviewedAt?: string
  reviewNotes?: string
  createdAt: string
}

export interface User {
  id: string
  username: string
  email: string
  role: 'viewer' | 'corrector' | 'editor' | 'admin'
  permissions: string[]
  createdAt: string
  lastLoginAt?: string
  isActive: boolean
}