import { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected error',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendlyNote =
        'Ocurrió un error al sincronizar tus ajustes. Puedes recargar la aplicación para continuar.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          friendlyNote =
            'No se pudo completar la sincronización con Google Firebase. Verifica tu sesión e intenta recargar.';
        }
      } catch {
        // Non-JSON error message; keep default friendly note
      }

      return (
        <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[#0B0F0E] p-4 text-[#F3F7F5]">
          <div className="w-full max-w-md rounded-2xl border border-[#24332D] bg-[#111816] p-6 shadow-2xl">
            <h1 className="font-display text-base font-bold text-[#F3F7F5]">
              Clover CCV Live
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A3B6AF]">
              {friendlyNote}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-semibold text-[#051B14] transition-colors hover:bg-[#34D399]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Recargar / Reload</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
