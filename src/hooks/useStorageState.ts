/**
 * 自定义 Hook: useStorageState
 * 同步管理 state 和 localStorage，避免重复代码
 * 支持防抖存储
 */

import { useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storageService';

interface UseStorageStateOptions {
  debounce?: boolean;
  serialize?: (value: unknown) => unknown;
  deserialize?: (value: unknown) => unknown;
}

/**
 * 创建一个同时同步到 localStorage 的 state
 * @param key localStorage 的键
 * @param defaultValue 默认值
 * @param options 选项
 * @returns [state, setState] 元组
 */
export function useStorageState<T>(
  key: string,
  defaultValue: T,
  options: UseStorageStateOptions = {}
): [T, (value: T | ((prev: T) => T)) => void] {
  const { debounce = true } = options;

  // 从 localStorage 初始化状态
  const [state, setState] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn(`Failed to parse stored value for key "${key}":`, e);
        return defaultValue;
      }
    }
    return defaultValue;
  });

  // 监听状态变化，更新 localStorage
  useEffect(() => {
    storageService.set(key, state, debounce);
  }, [state, key, debounce]);

  return [state, setState];
}

/**
 * 创建一个同时同步到 localStorage 的 Map state
 * 用于 Persona 等 Map 类型的数据
 */
export function useStorageMap<K extends string, V>(
  key: string,
  defaultValue?: Map<K, V>
): [Map<K, V>, (value: Map<K, V> | ((prev: Map<K, V>) => Map<K, V>)) => void] {
  const initialValue = defaultValue || new Map<K, V>();

  // 从 localStorage 初始化状态
  const [map, setMap] = useState<Map<K, V>>(() => {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      try {
        const entries = JSON.parse(stored);
        return new Map(entries);
      } catch (e) {
        console.warn(`Failed to parse stored map for key "${key}":`, e);
        return initialValue;
      }
    }
    return initialValue;
  });

  // 监听 map 变化，更新 localStorage
  useEffect(() => {
    storageService.set(key, Array.from(map.entries()), true);
  }, [map, key]);

  return [map, setMap];
}

/**
 * 获取所有待处理的防抖操作
 * 用于应用卸载或关闭时确保数据已保存
 */
export function useStorageFlush(): () => void {
  return useCallback(() => {
    storageService.flush();
  }, []);
}

export default useStorageState;
