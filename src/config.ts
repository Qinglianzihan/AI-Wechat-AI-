/**
 * 应用配置文件
 * 集中管理所有常量、超时时间、API 配置等
 */

// API 超时配置（毫秒）
export const API_TIMEOUTS = {
  FETCH_MODELS: 10000,
  GENERATE_REPLY: 30000,
  DETERMINE_SPEAKER: 15000,
} as const;

// 自动聊天配置
export const AUTO_CHAT_CONFIG = {
  POLL_INTERVAL: 1000, // 轮询间隔
  MIN_DELAY: 1500, // 最小响应延迟
  MAX_DELAY: 2500, // 最大响应延迟
  MANUAL_DELAY: 800, // 手动触发响应延迟
} as const;

// AI 生成配置
export const AI_GENERATION_CONFIG = {
  TEMPERATURE: 0.9,
  MAX_TOKENS: 500,
  RECENT_MESSAGES_COUNT: 20, // 考虑的最近消息数量
  CONTEXT_WINDOW: 3, // 用于判断下一个发言者的上下文消息数
  FALLBACK_MODEL: 'gpt-3.5-turbo',
} as const;

// 存储键配置
export const STORAGE_KEYS = {
  PERSONAS: 'ai_wechat_personas',
  CHATS: 'ai_wechat_chats',
  API_KEY: 'ai_wechat_api_key',
  BASE_URL: 'ai_wechat_base_url',
  MODEL_NAME: 'ai_wechat_model_name',
  LANGUAGE: 'ai_wechat_language',
  THEME: 'ai_wechat_theme',
  AVAILABLE_MODELS: 'ai_wechat_available_models'
} as const;

// 默认值
export const DEFAULTS = {
  LANGUAGE: 'zh' as const,
  THEME: 'light' as const,
  BASE_URL: 'https://api.newapi.pro/v1',
  MODEL_NAME: 'gpt-3.5-turbo',
} as const;

// 模型列表端点候选项
export const MODEL_ENDPOINTS = [
  { path: '/models', derived: '' },
  { path: '/v1/models', derived: '/v1' },
  { path: '/api/models', derived: '/v1' },
  { path: '/v1/models', derived: '/v1' },
] as const;

// localStorage 防抖延迟（毫秒）
export const STORAGE_DEBOUNCE_DELAY = 500;

// 消息分页配置
export const MESSAGE_PAGINATION = {
  INITIAL_BATCH: 50, // 初始加载的消息数
  LOAD_MORE_BATCH: 30, // 加载更多时的消息数
} as const;

// UI 配置
export const UI_CONFIG = {
  AVATAR_SIZE: 40,
  MESSAGE_AVATAR_SIZE: 32,
  CHAT_LIST_MAX_NAME_LENGTH: 30,
} as const;

// 日志级别
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

// 应用模式
export enum AppMode {
  DEVELOPMENT = 'development',
  PRODUCTION = 'production',
}

export const APP_MODE: AppMode = import.meta.env.MODE === 'production' 
  ? AppMode.PRODUCTION 
  : AppMode.DEVELOPMENT;

// 功能开关
export const FEATURE_FLAGS = {
  ENABLE_MESSAGE_SEARCH: false, // TODO: 实现消息搜索
  ENABLE_MESSAGE_EDIT: false,   // TODO: 实现消息编辑
  ENABLE_MESSAGE_RECALL: false, // TODO: 实现消息撤回
  ENABLE_FILE_UPLOAD: false,    // TODO: 实现文件上传
  ENABLE_VOICE_MESSAGE: false,  // TODO: 实现语音消息
  ENABLE_OFFLINE_MODE: false,   // TODO: 实现离线模式
} as const;
