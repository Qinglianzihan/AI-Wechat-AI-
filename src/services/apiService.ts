/**
 * API 请求服务
 * 提供带超时、取消、重试等功能的 fetch 包装
 */

import { API_TIMEOUTS } from '../config';

interface FetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
  signal?: AbortSignal;
}

interface FetchResponse<T> {
  data: T;
  status: number;
  statusText: string;
}

/**
 * 创建带超时的 fetch 请求
 */
export async function fetchWithTimeout<T = unknown>(
  url: string,
  options: FetchOptions = {}
): Promise<FetchResponse<T>> {
  const { timeout = 30000, retries = 0, ...fetchOptions } = options;

  let lastError: Error | null = null;
  let attempt = 0;

  while (attempt <= retries) {
    try {
      // 创建 AbortController 用于超时控制
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          signal: options.signal || controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(
            `HTTP ${response.status}: ${response.statusText}`
          );
        }

        const data = await response.json();
        return {
          data: data as T,
          status: response.status,
          statusText: response.statusText,
        };
      } finally {
        clearTimeout(timeoutId);
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // 如果是 AbortError（超时），重试
      if (lastError.name === 'AbortError') {
        if (attempt < retries) {
          attempt++;
          // 指数退避
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }

      throw lastError;
    }
  }

  throw lastError || new Error('Unknown error');
}

/**
 * 创建可取消的请求
 * 返回一个能够取消的 Promise
 */
export function createCancelableRequest<T>(
  url: string,
  options?: FetchOptions
): {
  promise: Promise<FetchResponse<T>>;
  abort: () => void;
} {
  const controller = new AbortController();

  return {
    promise: fetchWithTimeout<T>(url, {
      ...options,
      signal: controller.signal,
    }),
    abort: () => controller.abort(),
  };
}

/**
 * 请求去重器
 * 用于避免同时发送相同的请求
 */
class RequestDeduplicator {
  private pendingRequests = new Map<string, Promise<any>>();

  /**
   * 执行请求，如果已有相同请求在处理，则返回已有的 Promise
   */
  async execute<T>(
    key: string,
    requestFn: () => Promise<T>
  ): Promise<T> {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!;
    }

    const promise = requestFn()
      .then(result => {
        this.pendingRequests.delete(key);
        return result;
      })
      .catch(error => {
        this.pendingRequests.delete(key);
        throw error;
      });

    this.pendingRequests.set(key, promise);
    return promise;
  }

  /**
   * 清除所有待处理的请求
   */
  clear(): void {
    this.pendingRequests.clear();
  }
}

export const requestDeduplicator = new RequestDeduplicator();

/**
 * 日志中间件 - 用于调试
 */
export function logRequest(
  url: string,
  options?: RequestInit
): void {
  if (process.env.NODE_ENV === 'development') {
    console.debug(`[API] ${options?.method || 'GET'} ${url}`);
  }
}

export function logResponse<T>(
  response: FetchResponse<T>,
  url: string
): void {
  if (process.env.NODE_ENV === 'development') {
    console.debug(`[API] Response ${response.status} from ${url}`);
  }
}

export function logError(error: Error, url: string): void {
  console.error(`[API] Error from ${url}:`, error.message);
}

/**
 * 简化的 API 调用包装
 */
export async function apiCall<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const effectiveTimeout = options.timeout || API_TIMEOUTS.FETCH_MODELS;

  logRequest(url, options);

  try {
    const response = await fetchWithTimeout<T>(url, {
      ...options,
      timeout: effectiveTimeout,
    });

    logResponse(response, url);
    return response.data;
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), url);
    throw error;
  }
}

export default {
  fetchWithTimeout,
  createCancelableRequest,
  requestDeduplicator,
  apiCall,
};
