'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient, ApiResponse, handleApiError } from '../api';

// Generic API hook for any endpoint
export function useApi<T>(
  endpoint: string,
  options: {
    immediate?: boolean;
    dependencies?: any[];
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: any;
  } = {}
) {
  const { immediate = true, dependencies = [], method = 'GET', body } = options;
  
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (customBody?: any) => {
    setLoading(true);
    setError(null);

    try {
      let response: ApiResponse<T>;
      const requestBody = customBody || body;

      switch (method) {
        case 'GET':
          response = await apiClient.get<T>(endpoint);
          break;
        case 'POST':
          response = await apiClient.post<T>(endpoint, requestBody);
          break;
        case 'PUT':
          response = await apiClient.put<T>(endpoint, requestBody);
          break;
        case 'PATCH':
          response = await apiClient.patch<T>(endpoint, requestBody);
          break;
        case 'DELETE':
          response = await apiClient.delete<T>(endpoint);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }

      if (response.success) {
        setData(response.data || null);
      } else {
        setError(response.error || 'Unknown error occurred');
      }
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, [endpoint, method, body]);

  useEffect(() => {
    if (immediate && method === 'GET') {
      execute();
    }
  }, [execute, immediate, method, ...dependencies]);

  const refetch = useCallback(() => execute(), [execute]);

  return {
    data,
    loading,
    error,
    execute,
    refetch,
  };
}

// Specific hooks for common patterns
export function useFetch<T>(endpoint: string, dependencies: any[] = []) {
  return useApi<T>(endpoint, { immediate: true, dependencies, method: 'GET' });
}

export function useMutation<T>(endpoint: string, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST') {
  return useApi<T>(endpoint, { immediate: false, method });
}

// Pagination hook
export function usePagination<T>(
  endpoint: string,
  initialPage: number = 1,
  initialLimit: number = 10
) {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  
  const paginatedEndpoint = `${endpoint}?page=${page}&limit=${limit}`;
  
  const { data, loading, error, refetch } = useFetch<{
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>(paginatedEndpoint, [page, limit]);

  const nextPage = useCallback(() => {
    if (data?.pagination && page < data.pagination.totalPages) {
      setPage(prev => prev + 1);
    }
  }, [data?.pagination, page]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      setPage(prev => prev - 1);
    }
  }, [page]);

  const goToPage = useCallback((newPage: number) => {
    if (data?.pagination && newPage >= 1 && newPage <= data.pagination.totalPages) {
      setPage(newPage);
    }
  }, [data?.pagination]);

  const changeLimit = useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when changing limit
  }, []);

  return {
    data: data?.items || [],
    pagination: data?.pagination,
    loading,
    error,
    page,
    limit,
    nextPage,
    prevPage,
    goToPage,
    changeLimit,
    refetch,
  };
}

// Real-time data hook with polling
export function usePolling<T>(
  endpoint: string,
  interval: number = 5000,
  enabled: boolean = true
) {
  const { data, loading, error, refetch } = useFetch<T>(endpoint);

  useEffect(() => {
    if (!enabled) return;

    const intervalId = setInterval(() => {
      refetch();
    }, interval);

    return () => clearInterval(intervalId);
  }, [refetch, interval, enabled]);

  return { data, loading, error, refetch };
}