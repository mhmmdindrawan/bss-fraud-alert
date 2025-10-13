'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <DefaultErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

// Default error fallback component
interface ErrorFallbackProps {
  error?: Error;
  resetError?: () => void;
}

function DefaultErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-lg-em">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-xl-em text-center">
        <div className="mb-lg-em">
          <div className="mx-auto w-16 h-16 bg-error-100 rounded-full flex items-center justify-center mb-md-em">
            <svg
              className="w-8 h-8 text-error-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-xl-rem font-semibold text-gray-900 mb-sm-em">
            Oops! Terjadi Kesalahan
          </h2>
          <p className="text-sm-rem text-gray-600">
            Aplikasi mengalami kesalahan yang tidak terduga. Tim kami telah diberitahu dan sedang menangani masalah ini.
          </p>
        </div>

        {process.env.NODE_ENV === 'development' && error && (
          <div className="mb-lg-em p-md-em bg-gray-100 rounded text-left">
            <h3 className="text-sm-rem font-medium text-gray-900 mb-xs-em">
              Error Details (Development):
            </h3>
            <pre className="text-xs-rem text-gray-700 overflow-auto">
              {error.message}
            </pre>
          </div>
        )}

        <div className="space-y-sm-em">
          {resetError && (
            <button
              onClick={resetError}
              className="w-full bg-primary-600 text-white py-md-em px-lg-em rounded-md hover:bg-primary-700 transition-colors text-sm-rem font-medium"
            >
              Coba Lagi
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-gray-200 text-gray-800 py-md-em px-lg-em rounded-md hover:bg-gray-300 transition-colors text-sm-rem font-medium"
          >
            Muat Ulang Halaman
          </button>
        </div>
      </div>
    </div>
  );
}

// Hook for error handling in functional components
export function useErrorHandler() {
  const handleError = (error: Error) => {
    console.error('Error caught by useErrorHandler:', error);
    // You can integrate with error reporting services here
    // e.g., Sentry, LogRocket, etc.
  };

  return handleError;
}

// API Error component
interface ApiErrorProps {
  error: string;
  onRetry?: () => void;
  className?: string;
}

export function ApiError({ error, onRetry, className = '' }: ApiErrorProps) {
  return (
    <div className={`bg-error-50 border border-error-200 rounded-lg p-lg-em ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-error-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="ml-md-em flex-1">
          <h3 className="text-sm-rem font-medium text-error-800">
            Terjadi Kesalahan
          </h3>
          <p className="mt-xs-em text-sm-rem text-error-700">
            {error}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-md-em bg-error-600 text-white px-md-em py-xs-em rounded text-xs-rem font-medium hover:bg-error-700 transition-colors"
            >
              Coba Lagi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Network Error component
export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="text-center py-xl-em">
      <div className="mx-auto w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mb-md-em">
        <svg
          className="w-8 h-8 text-warning-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
          />
        </svg>
      </div>
      <h3 className="text-lg-rem font-medium text-gray-900 mb-sm-em">
        Koneksi Terputus
      </h3>
      <p className="text-sm-rem text-gray-600 mb-lg-em">
        Tidak dapat terhubung ke server. Periksa koneksi internet Anda.
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-primary-600 text-white px-lg-em py-md-em rounded-md hover:bg-primary-700 transition-colors text-sm-rem font-medium"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}