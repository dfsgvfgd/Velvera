import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : 'Unexpected runtime error';
    return {
      hasError: true,
      errorMessage: message,
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('[AppErrorBoundary] Uncaught render error:', error, info?.componentStack);
  }

  private handleReload = (): void => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false, errorMessage: '' });
    }
  };

  private handleRecoverSafeState = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  private handleResetSaveAndReload = (): void => {
    try {
      window.localStorage.removeItem('velvera_abyssal_save_v1');
    } catch {
      // Ignore storage access errors
    }
    this.handleReload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        data-testid="error-boundary-fallback"
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#09090E] text-[#F8FAFC]"
        role="alert"
      >
        <div className="df-modal-frame w-full max-w-md rounded-md p-5 space-y-4 text-center">
          <div className="font-display text-base sm:text-lg font-bold text-[#FACC15]">
            Pemulihan Layar Permainan
          </div>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">
            Terjadi gangguan tak terduga saat memuat tampilan. Progres tersimpan Anda tetap aman.
          </p>
          {this.state.errorMessage && (
            <div className="px-3 py-2 rounded bg-[#121420] border border-[#33384D] font-mono-num text-[10.5px] text-[#FCA5A5] break-words">
              {this.state.errorMessage}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRecoverSafeState}
              className="px-4 py-2 text-xs font-bold rounded bg-[#1B1D2B] hover:bg-[#272A3D] border border-[#8A7656]/70 text-[#F8FAFC] cursor-pointer"
            >
              Lanjutkan
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 text-xs font-bold rounded bg-[#7E22CE] hover:bg-[#9333EA] border border-[#C084FC]/70 text-white cursor-pointer"
            >
              Muat Ulang Game
            </button>
            <button
              type="button"
              onClick={this.handleResetSaveAndReload}
              className="px-3.5 py-2 text-xs font-semibold rounded bg-[#2B1218] hover:bg-[#3F1922] border border-[#F87171]/45 text-[#FECACA] cursor-pointer"
            >
              Reset Save &amp; Muat Ulang
            </button>
          </div>
        </div>
      </div>
    );
  }
}
