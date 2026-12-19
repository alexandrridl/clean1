import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Произошла непредвиденная ошибка интерфейса.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] px-6 text-[#0B0D12]">
          <div className="max-w-md w-full rounded-3xl bg-white border border-black/10 p-8 text-center">
            <h1 className="text-xl font-semibold tracking-tight mb-2">
              Что-то пошло не так
            </h1>
            <p className="text-sm text-[#525866] leading-relaxed mb-6">
              Не удалось отобразить страницу. Попробуйте обновить окно браузера.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#0066CC] text-white text-sm font-medium hover:bg-[#0052A3] transition-colors cursor-pointer whitespace-nowrap"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
