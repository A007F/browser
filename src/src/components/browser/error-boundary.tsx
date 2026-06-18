'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('SafeBrowse Error Boundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="h-screen w-screen flex items-center justify-center p-6"
          style={{ background: 'var(--browser-bg-primary, #0f1b2e)', color: 'var(--browser-text-primary, #e0e0e0)' }}
        >
          <div className="text-center max-w-md">
            <div className="mx-auto mb-6 w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'var(--browser-accent-dim, rgba(20,184,166,0.15))' }}
            >
              <AlertTriangle
                className="w-8 h-8"
                style={{ color: 'var(--browser-accent, #14b8a6)' }}
              />
            </div>
            <h1
              className="text-xl font-bold mb-3"
              style={{ color: 'var(--browser-text-primary, #e0e0e0)' }}
            >
              حدث خطأ غير متوقع
            </h1>
            <p
              className="text-sm mb-6 leading-relaxed"
              style={{ color: 'var(--browser-text-secondary, #94a3b8)' }}
            >
              {this.state.error?.message || 'حدث خطأ أثناء عرض الصفحة. يرجى المحاولة مرة أخرى.'}
            </p>
            <button
              onClick={this.handleRetry}
              className="px-6 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              style={{
                background: 'var(--browser-accent, #14b8a6)',
                color: 'var(--browser-accent-foreground, #ffffff)',
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLButtonElement).style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLButtonElement).style.opacity = '1';
              }}
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
