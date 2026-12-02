import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
};
type State = { hasError: boolean; error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 text-center min-h-[200px]">
        <AlertTriangle className="h-10 w-10 text-gold" />
        <h2 className="text-lg font-semibold text-cream">حدث خطأ غير متوقع / Something went wrong</h2>
        <p className="text-sm text-cream/60 max-w-md">{this.state.error?.message}</p>
        <button
          onClick={() => this.setState({ hasError: false, error: null })}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold/90 transition"
        >
          <RefreshCw className="h-4 w-4" /> إعادة المحاولة / Retry
        </button>
      </div>
    );
  }
}

export function RouteErrorFallback({ error, reset }: { error: Error; reset?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-12 text-center min-h-[50vh]">
      <AlertTriangle className="h-12 w-12 text-gold" />
      <h1 className="text-xl font-display font-bold text-cream">حدث خطأ / Error</h1>
      <p className="text-sm text-cream/60 max-w-lg">{error.message}</p>
      <div className="flex gap-3">
        {reset && (
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold/90 transition"
          >
            <RefreshCw className="h-4 w-4" /> إعادة المحاولة / Retry
          </button>
        )}
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-cream/20 px-4 py-2 text-sm font-semibold text-cream hover:bg-cream/10 transition"
        >
          الرئيسية / Home
        </a>
      </div>
    </div>
  );
}
