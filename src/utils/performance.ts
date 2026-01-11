/**
 * PERFORMANCE UTILITIES
 * 
 * Collection of utility functions for optimizing application performance.
 */

/**
 * Throttle function execution to at most once per specified interval
 * Use for: scroll handlers, resize handlers, mousemove
 */
export function throttle<T extends (...args: unknown[]) => void>(
  func: T,
  limit: number
): T {
  let inThrottle = false;
  
  return ((...args: unknown[]) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  }) as T;
}

/**
 * Debounce function execution until after specified delay
 * Use for: search input, form validation, window resize
 */
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  delay: number
): T & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  
  const debouncedFn = ((...args: unknown[]) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  }) as T & { cancel: () => void };

  debouncedFn.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debouncedFn;
}

/**
 * Memoize function results with LRU cache
 * Use for: expensive computations, API response transformations
 */
export function memoize<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
  options: { maxSize?: number; keyGenerator?: (...args: TArgs) => string } = {}
): (...args: TArgs) => TResult {
  const { maxSize = 100, keyGenerator = (...args) => JSON.stringify(args) } = options;
  const cache = new Map<string, { value: TResult; timestamp: number }>();

  return (...args: TArgs): TResult => {
    const key = keyGenerator(...args);

    if (cache.has(key)) {
      const entry = cache.get(key)!;
      // Move to end (most recently used)
      cache.delete(key);
      cache.set(key, entry);
      return entry.value;
    }

    const result = fn(...args);

    // Evict oldest if at capacity
    if (cache.size >= maxSize) {
      const firstKey = cache.keys().next().value;
      if (firstKey !== undefined) {
        cache.delete(firstKey);
      }
    }

    cache.set(key, { value: result, timestamp: Date.now() });
    return result;
  };
}

/**
 * Request Animation Frame based throttle
 * Use for: smooth scroll animations, canvas rendering
 */
export function rafThrottle<T extends (...args: unknown[]) => void>(func: T): T {
  let rafId: number | null = null;
  let lastArgs: unknown[] | null = null;

  const throttled = ((...args: unknown[]) => {
    lastArgs = args;

    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        func(...lastArgs!);
        rafId = null;
      });
    }
  }) as T;

  return throttled;
}

/**
 * Chunk array processing to avoid blocking main thread
 * Use for: processing large datasets, bulk DOM operations
 */
export async function processInChunks<T, R>(
  items: T[],
  processor: (item: T, index: number) => R,
  chunkSize = 100,
  delayMs = 0
): Promise<R[]> {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    
    // Process chunk
    for (let j = 0; j < chunk.length; j++) {
      results.push(processor(chunk[j], i + j));
    }
    
    // Yield to main thread between chunks
    if (i + chunkSize < items.length && delayMs >= 0) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  
  return results;
}

/**
 * Idle callback wrapper for non-critical work
 * Use for: analytics, prefetching, background sync
 */
export function runWhenIdle(callback: () => void, timeout = 5000): void {
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: IdleRequestCallback, options?: { timeout: number }) => number })
      .requestIdleCallback(callback, { timeout });
  } else {
    // Fallback for Safari
    setTimeout(callback, 1);
  }
}

/**
 * Performance measurement utility
 * Use for: debugging, performance monitoring
 */
export function measurePerformance<T>(name: string, fn: () => T): T {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
    return result;
  }
  return fn();
}

/**
 * Async version of performance measurement
 */
export async function measurePerformanceAsync<T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> {
  if (process.env.NODE_ENV === 'development') {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    console.log(`[Performance] ${name}: ${(end - start).toFixed(2)}ms`);
    return result;
  }
  return fn();
}
