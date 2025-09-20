'use client';

import { useCallback, useMemo, useRef, useState, useEffect } from 'react';

/**
 * Hook pour la gestion des performances avec debouncing
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook pour la gestion du throttling
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const lastRun = useRef(Date.now());

  return useCallback(
    ((...args) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      }
    }) as T,
    [callback, delay]
  );
}

/**
 * Hook pour la memoization avancée avec cache LRU
 */
export function useMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList,
  cacheSize: number = 10
): T {
  const cache = useRef(new Map<string, any>());
  const keyOrder = useRef<string[]>([]);

  return useCallback(
    ((...args) => {
      const key = JSON.stringify(args);
      
      if (cache.current.has(key)) {
        // Déplacer la clé à la fin (LRU)
        const index = keyOrder.current.indexOf(key);
        if (index > -1) {
          keyOrder.current.splice(index, 1);
          keyOrder.current.push(key);
        }
        return cache.current.get(key);
      }

      const result = callback(...args);
      
      // Ajouter au cache
      cache.current.set(key, result);
      keyOrder.current.push(key);

      // Nettoyer le cache si trop grand
      if (keyOrder.current.length > cacheSize) {
        const oldestKey = keyOrder.current.shift()!;
        cache.current.delete(oldestKey);
      }

      return result;
    }) as T,
    deps
  );
}

/**
 * Hook pour la pagination virtuelle
 */
export function useVirtualPagination<T>(
  items: T[],
  itemsPerPage: number = 20,
  bufferSize: number = 5
) {
  const [currentPage, setCurrentPage] = useState(0);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: itemsPerPage });

  const totalPages = Math.ceil(items.length / itemsPerPage);

  const visibleItems = useMemo(() => {
    const start = Math.max(0, visibleRange.start - bufferSize);
    const end = Math.min(items.length, visibleRange.end + bufferSize);
    return items.slice(start, end);
  }, [items, visibleRange.start, visibleRange.end, bufferSize]);

  const updateVisibleRange = useCallback((start: number, end: number) => {
    setVisibleRange({ start, end });
  }, []);

  const goToPage = useCallback((page: number) => {
    const newPage = Math.max(0, Math.min(page, totalPages - 1));
    setCurrentPage(newPage);
    const start = newPage * itemsPerPage;
    const end = start + itemsPerPage;
    updateVisibleRange(start, end);
  }, [totalPages, itemsPerPage, updateVisibleRange]);

  return {
    visibleItems,
    currentPage,
    totalPages,
    goToPage,
    updateVisibleRange,
    hasNextPage: currentPage < totalPages - 1,
    hasPrevPage: currentPage > 0
  };
}

/**
 * Hook pour la gestion des états de chargement avec cache
 */
export function useAsyncState<T>(
  asyncFunction: () => Promise<T>,
  deps: React.DependencyList,
  cacheKey?: string
) {
  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: Error | null;
  }>({
    data: null,
    loading: false,
    error: null
  });

  const cache = useRef(new Map<string, T>());

  const execute = useCallback(async () => {
    const key = cacheKey || JSON.stringify(deps);
    
    // Vérifier le cache
    if (cache.current.has(key)) {
      setState({
        data: cache.current.get(key)!,
        loading: false,
        error: null
      });
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await asyncFunction();
      cache.current.set(key, result);
      setState({
        data: result,
        loading: false,
        error: null
      });
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: error as Error
      });
    }
  }, deps);

  useEffect(() => {
    execute();
  }, deps);

  return {
    ...state,
    refetch: execute,
    clearCache: () => cache.current.clear()
  };
}

/**
 * Hook pour l'intersection observer (lazy loading)
 */
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const targetRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting && !hasIntersected) {
          setHasIntersected(true);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
        ...options
      }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [hasIntersected, options]);

  return {
    targetRef,
    isIntersecting,
    hasIntersected
  };
}

/**
 * Hook pour la gestion des performances de rendu
 */
export function useRenderOptimization() {
  const renderCount = useRef(0);
  const lastRenderTime = useRef(Date.now());

  useEffect(() => {
    renderCount.current += 1;
    const now = Date.now();
    const timeSinceLastRender = now - lastRenderTime.current;
    lastRenderTime.current = now;

    if (process.env.NODE_ENV === 'development') {
      console.log(`Render #${renderCount.current}, Time since last: ${timeSinceLastRender}ms`);
    }
  });

  return {
    renderCount: renderCount.current,
    optimizeCallback: useCallback,
    optimizeMemo: useMemo
  };
}