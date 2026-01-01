import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

interface User {
  id: number
  username: string
  email: string
  role: 'viewer' | 'corrector' | 'editor' | 'admin'
  permissions: string[]
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: { username: string; password: string }) => Promise<void>
  logout: () => void
  clearError: () => void
  checkAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,

        login: async (credentials) => {
          set({ isLoading: true, error: null })
          try {
            // 簡化版登錄 - FastAPI 後端不需要認證
            // 創建一個默認用戶
            const user: User = {
              id: 1,
              username: credentials.username,
              email: `${credentials.username}@example.com`,
              role: 'admin',
              permissions: ['read', 'write', 'delete', 'admin']
            }
            
            localStorage.setItem('user', JSON.stringify(user))
            
            set({ 
              user, 
              isAuthenticated: true, 
              isLoading: false,
              error: null
            })
          } catch (error: any) {
            const errorMessage = '登錄失敗'
            set({ 
              error: errorMessage, 
              isLoading: false 
            })
            throw new Error(errorMessage)
          }
        },

        logout: () => {
          localStorage.removeItem('user')
          set({ 
            user: null, 
            isAuthenticated: false,
            error: null
          })
        },

        clearError: () => {
          set({ error: null })
        },

        checkAuth: () => {
          const userStr = localStorage.getItem('user')
          const user = userStr ? JSON.parse(userStr) : null
          if (user) {
            set({ 
              user, 
              isAuthenticated: true 
            })
          }
        }
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({ 
          user: state.user, 
          isAuthenticated: state.isAuthenticated 
        }),
      }
    )
  )
)