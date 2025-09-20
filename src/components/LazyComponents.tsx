'use client';

import React, { Suspense, lazy } from 'react';
import { useIntersectionObserver } from '../hooks/usePerformance';

// Composants lazy-loaded
const PDFExportModal = lazy(() => import('./PDFExportModal'));
const TemplateSelector = lazy(() => import('./TemplateSelector'));
const TemplateManager = lazy(() => import('./TemplateManager'));
const DevisSummary = lazy(() => import('./DevisSummary'));

// Composant de chargement réutilisable
const LoadingSpinner = ({ size = 'medium' }: { size?: 'small' | 'medium' | 'large' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className="flex items-center justify-center p-4">
      <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-gray-300 border-t-blue-600`}></div>
    </div>
  );
};

// Composant de fallback pour les erreurs
const ErrorFallback = ({ error, retry }: { error: Error; retry: () => void }) => (
  <div className="flex flex-col items-center justify-center p-6 bg-red-50 rounded-lg border border-red-200">
    <div className="text-red-600 mb-2">
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </div>
    <p className="text-sm text-red-700 mb-3 text-center">
      Erreur lors du chargement du composant
    </p>
    <button
      onClick={retry}
      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
    >
      Réessayer
    </button>
  </div>
);

// HOC pour le lazy loading avec intersection observer
function withLazyLoading<P extends object>(
  Component: React.ComponentType<P>,
  fallback: React.ReactNode = <LoadingSpinner />
) {
  return function LazyLoadedComponent(props: P) {
    const { targetRef, hasIntersected } = useIntersectionObserver({
      threshold: 0.1,
      rootMargin: '100px'
    });

    return (
      <div ref={targetRef}>
        {hasIntersected ? (
          <Suspense fallback={fallback}>
            <Component {...props} />
          </Suspense>
        ) : (
          <div className="h-32 flex items-center justify-center">
            <div className="text-gray-400 text-sm">Chargement...</div>
          </div>
        )}
      </div>
    );
  };
}

// Composants optimisés avec lazy loading
export const LazyPDFExportModal = withLazyLoading(PDFExportModal, <LoadingSpinner size="small" />);
export const LazyTemplateSelector = withLazyLoading(TemplateSelector);
export const LazyTemplateManager = withLazyLoading(TemplateManager);
export const LazyDevisSummary = withLazyLoading(DevisSummary);

// Composant pour les listes virtualisées
interface VirtualizedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

export function VirtualizedList<T>({
  items,
  renderItem,
  itemHeight,
  containerHeight,
  overscan = 5
}: VirtualizedListProps<T>) {
  const [scrollTop, setScrollTop] = React.useState(0);

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleItems = items.slice(startIndex, endIndex + 1);
  const totalHeight = items.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  return (
    <div
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map((item, index) => (
            <div key={startIndex + index} style={{ height: itemHeight }}>
              {renderItem(item, startIndex + index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Composant pour les images lazy-loaded
interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5DaGFyZ2VtZW50Li4uPC90ZXh0Pjwvc3ZnPg==',
  ...props
}) => {
  const { targetRef, hasIntersected } = useIntersectionObserver();
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(false);

  return (
    <div ref={targetRef} className="relative">
      {hasIntersected && (
        <>
          <img
            {...props}
            src={loaded ? src : placeholder}
            alt={alt}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-50'} ${props.className || ''}`}
          />
          {!loaded && !error && (
            <img
              src={src}
              alt={alt}
              style={{ display: 'none' }}
              onLoad={() => setLoaded(true)}
              onError={() => setError(true)}
            />
          )}
        </>
      )}
    </div>
  );
};

export { LoadingSpinner, ErrorFallback, withLazyLoading };