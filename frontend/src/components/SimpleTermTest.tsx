import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3006/api'

export const SimpleTermTest: React.FC = () => {
  const [terms, setTerms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [token, setToken] = useState<string>('')

  useEffect(() => {
    const testLoginAndFetchTerms = async () => {
      try {
        // 1. 登錄獲取token
        console.log('1. 開始登錄...')
        const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
          username: 'admin',
          password: 'admin123'
        })
        
        console.log('2. 登錄響應:', loginResponse.data)
        const receivedToken = loginResponse.data.data.token
        setToken(receivedToken)
        
        // 2. 使用token獲取詞彙
        console.log('3. 使用token獲取詞彙...')
        const termsResponse = await axios.get(`${API_BASE_URL}/terms`, {
          headers: {
            'Authorization': `Bearer ${receivedToken}`
          }
        })
        
        console.log('4. 詞彙響應:', termsResponse.data)
        const fetchedTerms = termsResponse.data.data.terms
        setTerms(fetchedTerms)
        setLoading(false)
        
      } catch (err: any) {
        console.error('5. 錯誤:', err)
        setError(err.message || '未知錯誤')
        setLoading(false)
      }
    }

    testLoginAndFetchTerms()
  }, [])

  if (loading) {
    return (
      <div className="p-8 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">簡化測試 - 載入中...</h2>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-red-600">簡化測試 - 錯誤</h2>
        <div className="text-red-600">
          <p>錯誤: {error}</p>
          <p className="text-sm mt-2">Token: {token ? token.substring(0, 20) + '...' : '無'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">簡化測試 - 成功</h2>
      <div className="mb-4">
        <p className="text-green-600">✅ 成功獲取 {terms.length} 個詞彙</p>
        <p className="text-sm text-gray-600">Token: {token ? token.substring(0, 20) + '...' : '無'}</p>
      </div>
      
      {terms.length > 0 && (
        <div>
          <h3 className="font-semibold mb-2">前3個詞彙:</h3>
          <div className="space-y-2">
            {terms.slice(0, 3).map((term, index) => (
              <div key={term.id} className="border p-3 rounded">
                <p><strong>{term.term}</strong> - {term.chinese_meaning}</p>
                <p className="text-sm text-gray-600">分類: {term.category_name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}