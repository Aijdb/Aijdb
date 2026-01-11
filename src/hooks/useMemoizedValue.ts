import { useMemo, useCallback, useRef, useEffect } from 'react';

/**
 * PERFORMANCE OPTIMIZATION: Deep comparison memo
 * 
 * useMemo with deep comparison instead of reference equality.
 * Use sparingly - only when dealing with objects that are
 * frequently recreated with the same values.
 * 
 * Note: This uses JSON.stringify for comparison, which works well
 * for simple objects but won't handle circular references, functions,
 * or undefined values properly.
 */
export function useDeepMemo<T>(value: T): T {
  // Stringify to create a stable dependency
  const serialized = JSON.stringify(value);
  
  // useMemo will only update when serialized string changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => value, [serialized]);
}

/**
 * PERFORMANCE OPTIMIZATION: Stable callback
 * 
 * Returns a stable callback reference that always calls the latest
 * version of the provided function. Useful when you need a stable
 * reference for deps arrays but the callback logic changes.
 */
export function useStableCallback<T extends (...args: unknown[]) => unknown>(
  callback: T
): T {
  const callbackRef = useRef<T>(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const stableCallback = useCallback((...args: unknown[]) => {
    return callbackRef.current(...args);
  }, []);

  return stableCallback as T;
}

/**
 * PERFORMANCE OPTIMIZATION: Expensive computation memoization
 * 
 * Memoizes expensive computations with optional cache size limit.
 * Unlike useMemo, this persists across re-renders with different deps.
 */
export function useMemoizedComputation<TArgs extends unknown[], TResult>(
  compute: (...args: TArgs) => TResult,
  maxCacheSize = 10
): (...args: TArgs) => TResult {
  const cacheRef = useRef<Map<string, TResult>>(new Map());

  const memoizedCompute = useCallback(
    (...args: TArgs): TResult => {
      const key = JSON.stringify(args);
      const cache = cacheRef.current;

      if (cache.has(key)) {
        return cache.get(key)!;
      }

      const result = compute(...args);

      // Evict oldest entries if cache is full
      if (cache.size >= maxCacheSize) {
        const firstKey = cache.keys().next().value;
        if (firstKey !== undefined) {
          cache.delete(firstKey);
        }
      }

      cache.set(key, result);
      return result;
    },
    [compute, maxCacheSize]
  );

  return memoizedCompute;
}

