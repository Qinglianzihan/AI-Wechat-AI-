/**
 * 日志服务
 * 提供统一的日志记录和管理
 */

import { LogLevel, APP_MODE, AppMode } from '../config';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: unknown;
}

class LoggerService {
  private logs: LogEntry[] = [];
  private maxLogs = 1000;
  private logLevel: LogLevel = 
    import.meta.env.MODE === 'development' ? LogLevel.DEBUG : LogLevel.WARN;

  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const currentIndex = levels.indexOf(this.logLevel);
    const messageIndex = levels.indexOf(level);
    return messageIndex >= currentIndex;
  }

  private formatMessage(message: string, data?: unknown): string {
    if (data) {
      return `${message} ${JSON.stringify(data)}`;
    }
    return message;
  }

  private addLog(level: LogLevel, message: string, data?: unknown): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
    };

    this.logs.push(entry);

    // 限制日志数量
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // 在开发环境打印到控制台
    if (APP_MODE === AppMode.DEVELOPMENT) {
      const method = level as keyof typeof console;
      if (console[method]) {
        console[method](`[${level.toUpperCase()}] ${message}`, data);
      } else {
        console.log(`[${level.toUpperCase()}] ${message}`, data);
      }
    }
  }

  debug(message: string, data?: unknown): void {
    this.addLog(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: unknown): void {
    this.addLog(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: unknown): void {
    this.addLog(LogLevel.WARN, message, data);
  }

  error(message: string, error?: Error | unknown): void {
    const data = error instanceof Error ? {
      message: error.message,
      stack: error.stack,
    } : error;
    this.addLog(LogLevel.ERROR, message, data);
  }

  /**
   * 获取所有日志
   */
  getLogs(level?: LogLevel): LogEntry[] {
    if (!level) return [...this.logs];
    return this.logs.filter(log => log.level === level);
  }

  /**
   * 清空日志
   */
  clear(): void {
    this.logs = [];
  }

  /**
   * 导出日志为 JSON
   */
  export(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * 下载日志文件
   */
  downloadLogs(filename: string = 'logs.json'): void {
    const data = this.export();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export const logger = new LoggerService();

// 全局错误处理
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    logger.error('Uncaught error', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Unhandled promise rejection', event.reason);
  });
}

export default logger;
