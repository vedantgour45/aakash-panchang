import { AlertTriangle, RefreshCw } from 'lucide-react';
import { GlassPanel } from './GlassPanel';
import { PageLoader } from './PageLoader';
import type { ReactNode } from 'react';

interface QueryBoundaryProps<T> {
  isLoading: boolean;
  isError: boolean;
  data: T | undefined;
  loadingFallback?: ReactNode;
  errorTitle?: string;
  errorMessage?: string;
  onRetry?: () => void;
  children: (data: T) => ReactNode;
}

export function QueryBoundary<T>({
  isLoading,
  isError,
  data,
  loadingFallback,
  errorTitle = 'Could not load',
  errorMessage = 'We could not sync this data right now. Try again in a moment.',
  onRetry,
  children,
}: QueryBoundaryProps<T>) {
  if (isLoading || (!isError && data === undefined)) {
    return <>{loadingFallback ?? <PageLoader />}</>;
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center w-full py-12">
        <GlassPanel variant="alert" className="p-6 max-w-md text-center">
          <AlertTriangle className="w-9 h-9 text-[var(--status-bad)] mx-auto mb-3" />
          <h3 className="font-display text-base text-[var(--status-bad)] tracking-tight mb-1">{errorTitle}</h3>
          <p className="text-sm text-[var(--text-secondary)] mb-4">{errorMessage}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[color-mix(in_srgb,var(--accent-gold)_15%,transparent)] border border-[color-mix(in_srgb,var(--accent-gold)_35%,transparent)] text-[var(--accent-gold)] text-xs font-display tracking-widest uppercase hover:bg-[color-mix(in_srgb,var(--accent-gold)_25%,transparent)] transition-colors"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          )}
        </GlassPanel>
      </div>
    );
  }

  return <>{children(data as T)}</>;
}
