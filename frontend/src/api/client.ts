/**
 * API 客戶端配置 - 整合 FastAPI 後端
 */
import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";

// API 基礎配置 - 使用空字串讓請求通過 Vite 代理
// Vite 會將 /api/* 請求代理到 http://localhost:3006
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// 類型定義
export interface BuddhistTerm {
  id: number;
  term: string;
  index_word: string;
  explanation?: string;
  pinyin?: string;
  category?: string;
  source?: string;
  created_at: string;
  updated_at: string;
}

export interface BuddhistTermCreate {
  term: string;
  index_word: string;
  explanation?: string;
  pinyin?: string;
  category?: string;
  source?: string;
}

export interface BuddhistTermUpdate {
  term?: string;
  index_word?: string;
  explanation?: string;
  pinyin?: string;
  category?: string;
  source?: string;
}

export interface ApiListResponse<T> {
  data: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedTermsResponse {
  terms: BuddhistTerm[];
  total: number;
  skip: number;
  limit: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: "success" | "error";
}

export interface Statistics {
  total_terms: number;
  unique_index_words: number;
  categories: Record<string, number>;
}

export interface QueryParams {
  skip?: number;
  limit?: number;
  search?: string;
  category?: string;
  index_word?: string;
}

// 建立 Axios 實例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// 請求攔截器
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 可以在這裡添加認證 token
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 添加請求時間戳
    if (config.params) {
      config.params._t = Date.now();
    } else {
      config.params = { _t: Date.now() };
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 響應攔截器
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // 統一錯誤處理
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // 處理未授權
          localStorage.removeItem("auth_token");
          window.location.href = "/login";
          break;
        case 403:
          console.error("權限不足:", data.detail);
          break;
        case 404:
          console.error("資源不存在:", data.detail);
          break;
        case 422:
          console.error("資料驗證失敗:", data.detail);
          break;
        case 500:
          console.error("伺服器內部錯誤:", data.detail);
          break;
        default:
          console.error("API 錯誤:", data.detail || error.message);
      }
    } else if (error.request) {
      console.error("網路錯誤: 無法連接到伺服器");
    } else {
      console.error("請求配置錯誤:", error.message);
    }

    return Promise.reject(error);
  },
);

// API 服務類
export class BuddhistTermService {
  /**
   * 獲取詞彙列表
   */
  static async getTerms(params: QueryParams = {}): Promise<PaginatedTermsResponse> {
    try {
      const response = await apiClient.get<PaginatedTermsResponse>("/api/terms", {
        params,
      });
      return response.data;
    } catch (error) {
      console.error("獲取詞彙列表失敗:", error);
      throw error;
    }
  }

  /**
   * 根據 ID 獲取單個詞彙
   */
  static async getTermById(id: number): Promise<BuddhistTerm> {
    try {
      const response = await apiClient.get<BuddhistTerm>(`/api/terms/${id}`);
      return response.data;
    } catch (error) {
      console.error(`獲取詞彙 (ID: ${id}) 失敗:`, error);
      throw error;
    }
  }

  /**
   * 創建新詞彙
   */
  static async createTerm(termData: BuddhistTermCreate): Promise<BuddhistTerm> {
    try {
      const response = await apiClient.post<BuddhistTerm>(
        "/api/terms",
        termData,
      );
      return response.data;
    } catch (error) {
      console.error("創建詞彙失敗:", error);
      throw error;
    }
  }

  /**
   * 更新詞彙
   */
  static async updateTerm(
    id: number,
    termData: BuddhistTermUpdate,
  ): Promise<BuddhistTerm> {
    try {
      const response = await apiClient.put<BuddhistTerm>(
        `/api/terms/${id}`,
        termData,
      );
      return response.data;
    } catch (error) {
      console.error(`更新詞彙 (ID: ${id}) 失敗:`, error);
      throw error;
    }
  }

  /**
   * 刪除詞彙
   */
  static async deleteTerm(id: number): Promise<void> {
    try {
      await apiClient.delete(`/api/terms/${id}`);
    } catch (error) {
      console.error(`刪除詞彙 (ID: ${id}) 失敗:`, error);
      throw error;
    }
  }

  /**
   * 獲取所有分類
   */
  static async getCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>("/api/categories");
      return response.data;
    } catch (error) {
      console.error("獲取分類列表失敗:", error);
      throw error;
    }
  }

  /**
   * 獲取所有索引詞
   */
  static async getIndexWords(): Promise<string[]> {
    try {
      const response = await apiClient.get<string[]>("/api/index-words");
      return response.data;
    } catch (error) {
      console.error("獲取索引詞列表失敗:", error);
      throw error;
    }
  }

  /**
   * 獲取統計資訊
   */
  static async getStatistics(): Promise<Statistics> {
    try {
      const response = await apiClient.get<Statistics>("/api/statistics");
      return response.data;
    } catch (error) {
      console.error("獲取統計資訊失敗:", error);
      throw error;
    }
  }
}

// 系統 API 服務
export class SystemService {
  /**
   * 健康檢查
   */
  static async healthCheck(): Promise<{ status: string }> {
    try {
      const response = await apiClient.get<{ status: string }>("/api/health");
      return response.data;
    } catch (error) {
      console.error("健康檢查失敗:", error);
      throw error;
    }
  }

  /**
   * 獲取 API 資訊
   */
  static async getApiInfo(): Promise<any> {
    try {
      const response = await apiClient.get("/");
      return response.data;
    } catch (error) {
      console.error("獲取 API 資訊失敗:", error);
      throw error;
    }
  }
}

// 導出 API 客戶端實例，供其他地方使用
export default apiClient;
