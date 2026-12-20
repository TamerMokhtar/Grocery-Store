import { Component, type ErrorInfo, type ReactNode } from 'react';

/** Error boundaries must be class components – React has no hook equivalent yet. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container empty-state">
        <div className="empty-emoji">🥀</div>
        <h2>Something went wrong</h2>
        <p className="muted">{this.state.error.message}</p>
        <button className="btn btn-primary btn-md" onClick={() => window.location.assign('/')}>
          Back to home
        </button>
      </div>
    );
  }
}
