/**
 * 自定義 Hooks for API 操作
 */
import { useState, useEffect, useCallback, useMemo } from 'react'
import { BuddhistTerm, BuddhistTermService, BuddhistTermCreate, BuddhistTermUpdate, Statistics, QueryParams, PaginatedTermsResponse } from '@/api/client'

// 詞彙列表 Hook
export function useTerms(params: QueryParams = {}) {
  const [terms, setTerms] = useState<BuddhistTerm[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 提取 params 的各個屬性，用於依賴項
  const skip = params.skip ?? 0
  const limit = params.limit ?? 9
  const search = params.search ?? ''
  const category = params.category ?? ''
  const index_word = params.index_word ?? ''

  const fetchTerms = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const queryParams: QueryParams = {
        skip,
        limit,
        ...(search && { search }),
        ...(category && { category }),
        ...(index_word && { index_word }),
      }
      const data: PaginatedTermsResponse = await BuddhistTermService.getTerms(queryParams)
      setTerms(data.terms)
      setTotal(data.total)
    } catch (err: any) {
      setError(err.message || '獲取詞彙列表失敗')
      console.error('useTerms error:', err)
    } finally {
      setLoading(false)
    }
  }, [skip, limit, search, category, index_word])

  useEffect(() => {
    fetchTerms()
  }, [fetchTerms])

  return { terms, total, loading, error, refetch: fetchTerms }
}

// 單個詞彙 Hook
export function useTerm(id?: number) {
  const [term, setTerm] = useState<BuddhistTerm | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTerm = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await BuddhistTermService.getTermById(id)
      setTerm(data)
    } catch (err: any) {
      setError(err.message || '獲取詞彙失敗')
      console.error('useTerm error:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchTerm()
  }, [fetchTerm])

  return { term, loading, error, refetch: fetchTerm }
}

// 創建詞彙 Hook
export function useCreateTerm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createTerm = useCallback(async (termData: BuddhistTermCreate) => {
    try {
      setLoading(true)
      setError(null)
      const newTerm = await BuddhistTermService.createTerm(termData)
      return newTerm
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || '創建詞彙失敗'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  return { createTerm, loading, error }
}

// 更新詞彙 Hook
export function useUpdateTerm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateTerm = useCallback(async (id: number, termData: BuddhistTermUpdate) => {
    try {
      setLoading(true)
      setError(null)
      const updatedTerm = await BuddhistTermService.updateTerm(id, termData)
      return updatedTerm
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || '更新詞彙失敗'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  return { updateTerm, loading, error }
}

// 刪除詞彙 Hook
export function useDeleteTerm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deleteTerm = useCallback(async (id: number) => {
    try {
      setLoading(true)
      setError(null)
      await BuddhistTermService.deleteTerm(id)
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail || err.message || '刪除詞彙失敗'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  return { deleteTerm, loading, error }
}

// 分類列表 Hook
export function useCategories() {
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await BuddhistTermService.getCategories()
      setCategories(data)
    } catch (err: any) {
      setError(err.message || '獲取分類列表失敗')
      console.error('useCategories error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return { categories, loading, error, refetch: fetchCategories }
}

// 索引詞列表 Hook
export function useIndexWords() {
  const [indexWords, setIndexWords] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchIndexWords = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await BuddhistTermService.getIndexWords()
      setIndexWords(data)
    } catch (err: any) {
      setError(err.message || '獲取索引詞列表失敗')
      console.error('useIndexWords error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchIndexWords()
  }, [fetchIndexWords])

  return { indexWords, loading, error, refetch: fetchIndexWords }
}

// 統計資訊 Hook
export function useStatistics() {
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await BuddhistTermService.getStatistics()
      setStatistics(data)
    } catch (err: any) {
      setError(err.message || '獲取統計資訊失敗')
      console.error('useStatistics error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatistics()
  }, [fetchStatistics])

  return { statistics, loading, error, refetch: fetchStatistics }
}

// API 狀態 Hook
export function useApiHealth() {
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkHealth = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      await BuddhistTermService.getTerms({ limit: 1 })
      setIsHealthy(true)
    } catch (err: any) {
      setIsHealthy(false)
      setError(err.message || 'API 連接失敗')
      console.error('useApiHealth error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkHealth()
  }, [checkHealth])

  return { isHealthy, loading, error, checkHealth }
}
