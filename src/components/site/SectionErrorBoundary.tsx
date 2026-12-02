import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportLovableError } from "@/lib/lovable-error-reporting";

type Props = { children: ReactNode };
type State = { hasError: boolean; retryCount: number };

const MAX_RETRIES = 3;

export class SectionErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, retryCount: 0 };

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportLovableError(error, { boundary: "section", componentStack: info.componentStack ?? undefined });
  }

  handleRetry = () => {
    const next = this.state.retryCount + 1;
    if (next > MAX_RETRIES) return;
    const delay = Math.min(1000 * 2 ** this.state.retryCount, 8000);
    setTimeout(() => this.setState({ hasError: false, retryCount: next }), delay);
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const canRetry = this.state.retryCount < MAX_RETRIES;

    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-gold/30 bg-card/40 p-8 text-center backdrop-blur">
          <h2 className="text-lg font-semibold text-cream">
            حدث خطأ غير متوقع / Something went wrong
          </h2>
          <p className="mt-2 text-sm text-cream/70">
            نعتذر عن هذا الخلل. يمكنك إعادة المحاولة أو العودة للرئيسية.
            <br />
            We apologize for the error. You can retry or go home.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {canRetry && (
              <button
                onClick={this.handleRetry}
                className="inline-flex items-center rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
              >
                إعادة المحاولة / Retry ({MAX_RETRIES - this.state.retryCount} left)
              </button>
            )}
            <a
              href="/"
              className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-cream hover:bg-white/5 transition-colors"
            >
              الرئيسية / Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
