import { Component, type ReactNode } from 'react';
import { GlassPanel } from './GlassPanel';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      
      return (
        <GlassPanel variant="alert" className="p-6 m-4">
          <h2 className="font-display text-lg text-red-400 tracking-widest uppercase mb-2">Cosmic Disturbance</h2>
          <p className="text-xs text-secondary font-data tracking-wider">
            {this.state.error?.message || 'An unexpected error occurred in this component.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-4 px-4 py-2 rounded-lg bg-gold/20 border border-gold/30 text-gold text-base font-display tracking-widest uppercase hover:bg-gold/30 transition-colors"
          >
            Realign Orbit
          </button>
        </GlassPanel>
      );
    }

    return this.props.children;
  }
}
