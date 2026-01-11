import { lazy, ComponentType } from 'react';

/**
 * PERFORMANCE OPTIMIZATION: Enhanced Lazy Import
 * 
 * Provides additional features on top of React.lazy():
 * - Retry logic for failed imports
 * - Prefetching capability
 * - Named export support
 */

interface LazyImportOptions {
  retries?: number;
  retryDelay?: number;
}

/**
 * Lazy import with automatic retry on failure
 * Useful for handling network issues gracefully
 */
export function lazyWithRetry<T extends ComponentType<unknown>>(
  importFn: () => Promise<{ default: T }>,
  options: LazyImportOptions = {}
): React.LazyExoticComponent<T> {
  const { retries = 3, retryDelay = 1000 } = options;

  return lazy(async () => {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        return await importFn();
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < retries - 1) {
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }

    throw lastError;
  });
}

/**
 * Lazy import for named exports
 * React.lazy only supports default exports by default
 */
export function lazyNamed<
  T extends ComponentType<unknown>,
  M extends { [key: string]: T }
>(
  importFn: () => Promise<M>,
  exportName: keyof M
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const module = await importFn();
    return { default: module[exportName] };
  });
}

/**
 * Preload a lazy component
 * Call this on hover/focus to start loading before navigation
 */
export function preloadComponent(
  importFn: () => Promise<{ default: ComponentType<unknown> }>
): void {
  importFn().catch(() => {
    // Silently fail - component will be loaded on actual navigation
  });
}

/**
 * Create a preloadable lazy component
 * Returns both the lazy component and a preload function
 */
export function createPreloadableLazy<T extends ComponentType<unknown>>(
  importFn: () => Promise<{ default: T }>
): {
  Component: React.LazyExoticComponent<T>;
  preload: () => void;
} {
  let modulePromise: Promise<{ default: T }> | null = null;

  const Component = lazy(() => {
    if (!modulePromise) {
      modulePromise = importFn();
    }
    return modulePromise;
  });

  const preload = () => {
    if (!modulePromise) {
      modulePromise = importFn();
    }
  };

  return { Component, preload };
}

/**
 * Intersection Observer based lazy loading
 * Starts loading component when element approaches viewport
 */
export function lazyWithIntersection<T extends ComponentType<unknown>>(
  importFn: () => Promise<{ default: T }>,
  options: IntersectionObserverInit = { rootMargin: '200px' }
): {
  Component: React.LazyExoticComponent<T>;
  observerCallback: (element: Element | null) => void;
} {
  let modulePromise: Promise<{ default: T }> | null = null;
  let observer: IntersectionObserver | null = null;

  const Component = lazy(() => {
    if (!modulePromise) {
      modulePromise = importFn();
    }
    return modulePromise;
  });

  const observerCallback = (element: Element | null) => {
    if (!element) {
      observer?.disconnect();
      return;
    }

    observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !modulePromise) {
        modulePromise = importFn();
        observer?.disconnect();
      }
    }, options);

    observer.observe(element);
  };

  return { Component, observerCallback };
}
