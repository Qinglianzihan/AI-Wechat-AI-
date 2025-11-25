/**
 * 存储服务
 * 提供防抖的 localStorage 操作和持久化管理
 */

import { STORAGE_KEYS, STORAGE_DEBOUNCE_DELAY } from '../config';
import { Persona, ChatSession, Language, Theme } from '../types';

interface StorageItem<T> {
  key: string;
  value: T;
  debounceTimer?: number;
}

class StorageService {
  private debounceTimers = new Map<string, number>();

  /**
   * 设置值到 localStorage（带防抖）
   */
  set<T>(key: string, value: T, debounce: boolean = true): void {
    if (!debounce) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error(`Failed to save ${key} to localStorage:`, e);
      }
      return;
    }

    // 清除现有的定时器
    if (this.debounceTimers.has(key)) {
      clearTimeout(this.debounceTimers.get(key));
    }

    // 设置新的防抖定时器
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        this.debounceTimers.delete(key);
      } catch (e) {
        console.error(`Failed to save ${key} to localStorage:`, e);
      }
    }, STORAGE_DEBOUNCE_DELAY);

    this.debounceTimers.set(key, timer);
  }

  /**
   * 从 localStorage 读取值
   */
  get<T>(key: string, defaultValue?: T): T | undefined {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error(`Failed to read ${key} from localStorage:`, e);
      return defaultValue;
    }
  }

  /**
   * 删除值
   */
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
      if (this.debounceTimers.has(key)) {
        clearTimeout(this.debounceTimers.get(key));
        this.debounceTimers.delete(key);
      }
    } catch (e) {
      console.error(`Failed to remove ${key} from localStorage:`, e);
    }
  }

  /**
   * 清空所有数据
   */
  clear(): void {
    try {
      // 清除所有防抖定时器
      this.debounceTimers.forEach(timer => clearTimeout(timer));
      this.debounceTimers.clear();
      localStorage.clear();
    } catch (e) {
      console.error('Failed to clear localStorage:', e);
    }
  }

  /**
   * 强制刷新所有待处理的防抖操作
   */
  flush(): void {
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
    
    // 重新写入当前的值
    // 这会由应用的 useEffect 处理
  }

  // ===== 便捷方法 =====

  setPersonas(personas: Map<string, Persona>): void {
    this.set(STORAGE_KEYS.PERSONAS, Array.from(personas.entries()));
  }

  getPersonas(): Map<string, Persona> | undefined {
    const data = this.get<Array<[string, Persona]>>(STORAGE_KEYS.PERSONAS);
    return data ? new Map(data) : undefined;
  }

  setChats(chats: ChatSession[]): void {
    this.set(STORAGE_KEYS.CHATS, chats);
  }

  getChats(): ChatSession[] | undefined {
    return this.get<ChatSession[]>(STORAGE_KEYS.CHATS);
  }

  setApiKey(key: string): void {
    this.set(STORAGE_KEYS.API_KEY, key, false); // 不防抖，立即保存敏感信息
  }

  getApiKey(): string | undefined {
    return this.get<string>(STORAGE_KEYS.API_KEY);
  }

  setBaseURL(url: string): void {
    this.set(STORAGE_KEYS.BASE_URL, url);
  }

  getBaseURL(): string | undefined {
    return this.get<string>(STORAGE_KEYS.BASE_URL);
  }

  setModelName(model: string): void {
    this.set(STORAGE_KEYS.MODEL_NAME, model);
  }

  getModelName(): string | undefined {
    return this.get<string>(STORAGE_KEYS.MODEL_NAME);
  }

  setLanguage(language: Language): void {
    this.set(STORAGE_KEYS.LANGUAGE, language, false); // 不防抖，立即切换
  }

  getLanguage(): Language | undefined {
    return this.get<Language>(STORAGE_KEYS.LANGUAGE);
  }

  setTheme(theme: Theme): void {
    this.set(STORAGE_KEYS.THEME, theme, false); // 不防抖，立即切换
  }

  getTheme(): Theme | undefined {
    return this.get<Theme>(STORAGE_KEYS.THEME);
  }

  setAvailableModels(models: string[]): void {
    this.set(STORAGE_KEYS.AVAILABLE_MODELS, models);
  }

  getAvailableModels(): string[] | undefined {
    return this.get<string[]>(STORAGE_KEYS.AVAILABLE_MODELS);
  }
}

// 创建单例实例
export const storageService = new StorageService();

export default storageService;
