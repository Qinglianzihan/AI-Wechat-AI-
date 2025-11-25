/**
 * Error Boundary 组件
 * 捕获并显示组件树中发生的错误
 */

import React, { ReactNode, ErrorInfo } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({
      error,
      errorInfo,
    });

    // 调用外部错误处理回调
    this.props.onError?.(error, errorInfo);

    // 记录错误到控制台（仅开发环境）
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    const { hasError, error } = this.state;
    const { children, fallback } = this.props;

    if (hasError && error) {
      // 使用自定义 fallback
      if (fallback) {
        return fallback(error, this.handleRetry);
      }

      // 默认错误界面
      return (
        <div className="w-full h-full flex items-center justify-center bg-red-50 p-4">
          <div className="max-w-md bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <h2 className="text-lg font-semibold text-red-900">出错了</h2>
            </div>
            <p className="text-sm text-gray-700 mb-4">
              应用遇到了一个错误，请尝试刷新页面。
            </p>
            <details className="mb-4 text-xs text-gray-600">
              <summary className="cursor-pointer font-medium mb-2">错误详情</summary>
              <pre className="bg-gray-100 p-2 rounded overflow-auto max-h-32">
                {error.message}
                {'\n'}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
            <button
              onClick={this.handleRetry}
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition"
            >
              <RefreshCw className="w-4 h-4" />
              重试
            </button>
          </div>
        </div>
      );
    }

    return children;
  }
}

export default ErrorBoundary;
