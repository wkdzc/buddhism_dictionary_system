import React, { useEffect, useState } from 'react'
import { useTermStore } from '@/stores/terms'

export const DebugTerms: React.FC = () => {
  const { terms, loading, error, fetchTerms } = useTermStore()
  const [debugInfo, setDebugInfo] = useState<string>('')

  useEffect(() => {
    const loadData = async () => {
      console.log('開始獲取詞彙數據...')
      setDebugInfo('開始獲取詞彙數據...')
      
      try {
        await fetchTerms()
        console.log('詞彙數據獲取完成')
        console.log('詞彙數量:', terms.length)
        console.log('詞彙數據:', terms)
        console.log('加載狀態:', loading)
        console.log('錯誤信息:', error)
        
        setDebugInfo(`
          詞彙數據獲取完成\n
          詞彙數量: ${terms.length}\n
          加載狀態: ${loading}\n
          錯誤信息: ${error || '無'}\n
          第一個詞彙: ${terms.length > 0 ? JSON.stringify(terms[0], null, 2) : '無數據'}
        `)
      } catch (err) {
        console.error('獲取詞彙數據失敗:', err)
        setDebugInfo(`獲取詞彙數據失敗: ${err}`)
      }
    }

    loadData()
  }, [])

  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">調試詞彙數據</h2>
      
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">實時狀態</h3>
        <div className="bg-gray-100 p-4 rounded-lg">
          <p>加載狀態: {loading ? '加載中...' : '完成'}</p>
          <p>詞彙數量: {terms.length}</p>
          <p>錯誤: {error || '無'}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">調試信息</h3>
        <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-auto max-h-64">
          {debugInfo || '等待數據...'}
        </pre>
      </div>

      {terms.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-2">詞彙列表</h3>
          <div className="space-y-2">
            {terms.slice(0, 5).map((term, index) => (
              <div key={term.id} className="border p-3 rounded">
                <h4 className="font-semibold">{term.term}</h4>
                <p className="text-sm text-gray-600">{term.chinese_meaning}</p>
                <p className="text-xs text-gray-500">分類: {term.category_name}</p>
              </div>
            ))}
            {terms.length > 5 && (
              <p className="text-sm text-gray-500">還有 {terms.length - 5} 個詞彙...</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}