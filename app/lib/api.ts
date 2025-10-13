// API Configuration and utilities
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  status?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Error types
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// Request configuration
interface RequestConfig extends RequestInit {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

// Create fetch with timeout
const fetchWithTimeout = async (
  url: string, 
  options: RequestConfig = {}
): Promise<Response> => {
  const { timeout = 10000, ...fetchOptions } = options;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

// Retry logic
const withRetry = async <T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && error instanceof ApiError && error.status >= 500) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

// Main API client
class ApiClient {
  private baseURL: string;
  private defaultHeaders: HeadersInit;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const { retries = 3, retryDelay = 1000, ...requestConfig } = config;
    
    const url = `${this.baseURL}${endpoint}`;
    
    return withRetry(async () => {
      try {
        const response = await fetchWithTimeout(url, {
          headers: {
            ...this.defaultHeaders,
            ...requestConfig.headers,
          },
          ...requestConfig,
        });

        // Handle different response types
        let data;
        const contentType = response.headers.get('content-type');
        
        if (contentType?.includes('application/json')) {
          data = await response.json();
        } else {
          data = await response.text();
        }

        if (!response.ok) {
          throw new ApiError(
            data?.message || `HTTP ${response.status}: ${response.statusText}`,
            response.status,
            data?.code
          );
        }

        return {
          success: true,
          data,
          status: response.status,
        };
      } catch (error) {
        if (error instanceof ApiError) {
          throw error;
        }
        
        // Handle network errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
          throw new ApiError('Network error - please check your connection', 0, 'NETWORK_ERROR');
        }
        
        // Handle timeout errors
        if (error.name === 'AbortError') {
          throw new ApiError('Request timeout', 408, 'TIMEOUT');
        }
        
        throw new ApiError('An unexpected error occurred', 500, 'UNKNOWN_ERROR');
      }
    }, retries, retryDelay);
  }

  // HTTP Methods
  async get<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }

  // Set authorization header
  setAuthToken(token: string) {
    this.defaultHeaders = {
      ...this.defaultHeaders,
      Authorization: `Bearer ${token}`,
    };
  }

  // Remove authorization header
  clearAuthToken() {
    const { Authorization, ...headers } = this.defaultHeaders as any;
    this.defaultHeaders = headers;
  }
}

// Create default API client instance
export const apiClient = new ApiClient();

// Utility functions for common patterns
export const handleApiError = (error: unknown): string => {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
      case 'TIMEOUT':
        return 'Permintaan timeout. Silakan coba lagi.';
      case 'UNAUTHORIZED':
        return 'Sesi Anda telah berakhir. Silakan login kembali.';
      case 'FORBIDDEN':
        return 'Anda tidak memiliki akses untuk melakukan tindakan ini.';
      case 'NOT_FOUND':
        return 'Data yang diminta tidak ditemukan.';
      case 'VALIDATION_ERROR':
        return 'Data yang dikirim tidak valid. Periksa kembali input Anda.';
      default:
        return error.message || 'Terjadi kesalahan yang tidak diketahui.';
    }
  }
  
  return 'Terjadi kesalahan yang tidak diketahui.';
};

export default apiClient;