import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { termAPI, categoryAPI } from '@/services/api'

export interface Term {
  id: number
  term: string
  chinese_meaning: string
  english_meaning: string
  tibetan_meaning: string
  sanskrit: string
  pinyin: string
  category_id: number
  category_name: string
  description: string
  etymology: string
  usage_notes: string
  cultural_context: string
  synonyms: string
  related_terms: string
  audio_url: string
  images: string
  sources: string
  difficulty_level: number
  is_verified: boolean
  created_by: number
  created_by_name: string
  updated_by: number
  created_at: string
  updated_at: string
}

export interface Category {
  id: number
  name: string
  description: string
  sort_order: number
  created_at: string
}

export interface TermFormData {
  term: string
  pinyin: string
  sanskrit: string
  category_id: number
  difficulty_level: number
  chinese_meaning: string
  english_meaning: string
  tibetan_meaning: string
  description: string
  etymology: string
  usage_notes: string
  cultural_context: string
  synonyms: string
  related_terms: string
  sources: string
  tags: string
  is_verified: boolean
}

interface TermState {
  terms: Term[]
  categories: Category[]
  loading: boolean
  error: string | null
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
  searchParams: {
    search: string
    category: string
    verified: string
  }
  
  // Actions
  fetchTerms: (params?: any) => Promise<void>
  fetchTerm: (id: number) => Promise<Term | null>
  createTerm: (data: TermFormData) => Promise<void>
  updateTerm: (id: number, data: TermFormData) => Promise<void>
  deleteTerm: (id: number) => Promise<void>
  fetchCategories: () => Promise<void>
  setSearchParams: (params: Partial<TermState['searchParams']>) => void
  clearError: () => void
}

export const useTermStore = create<TermState>()(
  devtools(
    (set, get) => ({
      terms: [],
      categories: [],
      loading: false,
      error: null,
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        pages: 0
      },
      searchParams: {
        search: '',
        category: '',
        verified: ''
      },

      fetchTerms: async (params = {}) => {
        set({ loading: true, error: null })
        try {
          const currentParams = get().searchParams
          const queryParams = {
            ...currentParams,
            ...params,
            page: params.page || get().pagination.page,
            limit: params.limit || get().pagination.limit
          }

          const response = await termAPI.getTerms(queryParams)
          console.log('API Response:', response.data)
          const { terms, pagination } = response.data.data
          
          console.log('Terms data:', terms)
          console.log('Pagination:', pagination)
          
          set({
            terms,
            pagination,
            loading: false,
            error: null
          })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '獲取詞彙列表失敗'
          console.error('Fetch terms error:', error)
          set({
            error: errorMessage,
            loading: false
          })
        }
      },

      fetchTerm: async (id: number) => {
        set({ loading: true, error: null })
        try {
          const response = await termAPI.getTerm(id)
          const term = response.data.data
          set({ loading: false, error: null })
          return term
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '獲取詞彙詳情失敗'
          set({
            error: errorMessage,
            loading: false
          })
          return null
        }
      },

      createTerm: async (data: TermFormData) => {
        set({ loading: true, error: null })
        try {
          await termAPI.createTerm(data)
          await get().fetchTerms()
          set({ loading: false, error: null })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '創建詞彙失敗'
          set({
            error: errorMessage,
            loading: false
          })
          throw new Error(errorMessage)
        }
      },

      updateTerm: async (id: number, data: Partial<Term>) => {
        set({ loading: true, error: null })
        try {
          await termAPI.updateTerm(id, data)
          await get().fetchTerms()
          set({ loading: false, error: null })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '更新詞彙失敗'
          set({
            error: errorMessage,
            loading: false
          })
          throw new Error(errorMessage)
        }
      },

      deleteTerm: async (id: number) => {
        set({ loading: true, error: null })
        try {
          await termAPI.deleteTerm(id)
          await get().fetchTerms()
          set({ loading: false, error: null })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '刪除詞彙失敗'
          set({
            error: errorMessage,
            loading: false
          })
          throw new Error(errorMessage)
        }
      },

      fetchCategories: async () => {
        set({ loading: true, error: null })
        try {
          const response = await categoryAPI.getCategories()
          const categories = response.data.data
          set({
            categories,
            loading: false,
            error: null
          })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || '獲取分類失敗'
          set({
            error: errorMessage,
            loading: false
          })
        }
      },

      setSearchParams: (params: Partial<TermState['searchParams']>) => {
        set((state) => ({
          searchParams: {
            ...state.searchParams,
            ...params
          }
        }))
      },

      clearError: () => {
        set({ error: null })
      }
    })
  )
)