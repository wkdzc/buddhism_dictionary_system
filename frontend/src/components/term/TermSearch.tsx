/**
 * 詞彙搜尋組件 - 整合 FastAPI
 */
import React, { useState, useEffect } from 'react'
import { Button } from '../common/Button'
import { useCategories, useIndexWords } from '@/hooks/useApi'
import { Search, Filter, X } from 'lucide-react'

export interface SearchParams {
  search?: string
  category?: string
  index_word?: string
  limit?: number
  skip?: number
}

interface TermSearchProps {
  onSearch: (params: SearchParams) => void
  loading?: boolean
  initialParams?: SearchParams
}

export const TermSearch: React.FC<TermSearchProps> = ({
  onSearch,
  loading = false,
  initialParams = {},
}) => {
  const [searchTerm, setSearchTerm] = useState(initialParams.search || '')
  const [selectedCategory, setSelectedCategory] = useState(initialParams.category || '')
  const [selectedIndexWord, setSelectedIndexWord] = useState(initialParams.index_word || '')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const { categories, loading: categoriesLoading } = useCategories()
  const { indexWords, loading: indexWordsLoading } = useIndexWords()

  useEffect(() => {
    setSearchTerm(initialParams.search || '')
    setSelectedCategory(initialParams.category || '')
    setSelectedIndexWord(initialParams.index_word || '')
  }, [initialParams])

  const handleSearch = () => {
    // 處理多個分詞搜索：支持空格、逗號、換行符分隔
    const searchTerms = searchTerm
      .trim()
      .split(/[\s,，\n]+/)
      .filter(term => term.length > 0)
      .join(' ') // 用空格連接，後端會處理多個關鍵詞

    const params: SearchParams = {
      search: searchTerms || undefined,
      category: selectedCategory || undefined,
      index_word: selectedIndexWord || undefined,
      limit: 9,
      skip: 0,
    }
    onSearch(params)
  }

  const handleClear = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setSelectedIndexWord('')
    onSearch({ limit: 12, skip: 0 })
  }

  const hasActiveFilters = searchTerm || selectedCategory || selectedIndexWord

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="space-y-4">
        {/* 基本搜尋 */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <textarea
              placeholder="搜尋詞彙內容（支持多個分詞，用空格、逗號或換行分隔）例如：一明 一空 一真"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              disabled={loading}
              rows={2}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#8B4513] focus:ring-2 focus:ring-[#8B4513] sm:text-sm placeholder-gray-400 pl-10 pr-24 py-3 resize-y min-h-[100px] transition-colors"
            />
            <Search
              className="absolute text-gray-400 pointer-events-none left-3 top-3"
              size={20}
            />
            <div className="absolute px-2 py-1 text-xs text-gray-400 rounded bottom-2 right-2 bg-white/80">
              Enter 搜尋
            </div>
          </div>

          <Button
            onClick={handleSearch}
            disabled={loading}
            loading={loading}
          >
            搜尋
          </Button>

          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={loading}
            >
              <X size={16} className="mr-1" />
              清除
            </Button>
          )}

          <Button
            variant="outline"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <Filter size={16} className="mr-1" />
            {showAdvanced ? '簡易' : '進階'}
          </Button>
        </div>

        {/* 進階篩選 */}
        {showAdvanced && (
          <div className="pt-4 space-y-3 border-t">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* 分類篩選 */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  分類篩選
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  disabled={categoriesLoading || loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">所有分類</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* 索引詞篩選 */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  索引詞(首字)篩選
                </label>
                <select
                  value={selectedIndexWord}
                  onChange={(e) => setSelectedIndexWord(e.target.value)}
                  disabled={indexWordsLoading || loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">所有索引詞</option>
                  {indexWords.map((indexWord) => (
                    <option key={indexWord} value={indexWord}>
                      {indexWord}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 進階搜尋按鈕 */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={handleClear}
                disabled={loading}
              >
                重置篩選
              </Button>
              <Button
                onClick={handleSearch}
                disabled={loading}
                loading={loading}
              >
                應用篩選
              </Button>
            </div>
          </div>
        )}

        {/* 活動篩選標籤 */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 pt-2">
            {searchTerm && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 max-w-md">
                <span className="truncate">搜尋: {searchTerm}</span>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    handleSearch()
                  }}
                  className="flex-shrink-0 ml-1 text-blue-600 hover:text-blue-800"
                  type="button"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {selectedCategory && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                分類: {selectedCategory}
                <button
                  onClick={() => {
                    setSelectedCategory('')
                    handleSearch()
                  }}
                  className="ml-1 text-green-600 hover:text-green-800"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {selectedIndexWord && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                索引詞: {selectedIndexWord}
                <button
                  onClick={() => {
                    setSelectedIndexWord('')
                    handleSearch()
                  }}
                  className="ml-1 text-purple-600 hover:text-purple-800"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
