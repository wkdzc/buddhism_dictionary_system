import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 請求攔截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 響應攔截器
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// 認證相關API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  }
}

// 分類相關API
export const categoryAPI = {
  getCategories: () => api.get('/categories'),
}

// 為了向後兼容，也導出categoriesAPI
export const categoriesAPI = categoryAPI;

// 詞彙相關API
export const termAPI = {
  getTerms: (params = {}) => api.get('/terms', { params }),
  getTerm: (id) => api.get(`/terms/${id}`),
  createTerm: (data) => api.post('/terms', data),
  updateTerm: (id, data) => api.put(`/terms/${id}`, data),
  deleteTerm: (id) => api.delete(`/terms/${id}`),
}

export default api