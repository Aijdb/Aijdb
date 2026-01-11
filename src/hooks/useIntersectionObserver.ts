import { useEffect, useState, useCallback } from 'react';

interface UseIntersectionObserverOptions {
  threshold?: number | number[];
  root?: Element | null;
  rootMargin?: string;
  freezeOnceVisible?: boolean;
}

interface UseIntersectionObserverReturn {
  ref: (node: Element | null) => void;
  isIntersecting: boolean;
  entry?: IntersectionObserverEntry;
}

/**
 * PERFORMANCE OPTIMIZATION: Intersection Observer Hook
 * 
 * Use this hook to detect when elements enter the viewport.
 * Perfect for:
 * - Lazy loading images
 * - Infinite scroll pagination
 * - Triggering animations on scroll
 * - Analytics tracking for element visibility
 */
export function useIntersectionObserver({
  threshold = 0,
  root = null,
  rootMargin = '0px',
  freezeOnceVisible = true,
}: UseIntersectionObserverOptions = {}): UseIntersectionObserverReturn {
  const [entry, setEntry] = useState<IntersectionObserverEntry>();
  const [node, setNode] = useState<Element | null>(null);
  
  const frozen = entry?.isIntersecting && freezeOnceVisible;

  // Memoized callback ref to avoid re-creating observer
  const ref = useCallback((node: Element | null) => {
    setNode(node);
  }, []);

  useEffect(() => {
    // Skip if no node or already frozen
    if (!node || frozen) return;

    // Check for IntersectionObserver support
    if (!('IntersectionObserver' in window)) {
      // Fallback: assume visible for browsers without support
      // Use a microtask to avoid synchronous setState in effect
      queueMicrotask(() => {
        setEntry({ isIntersecting: true } as IntersectionObserverEntry);
      });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setEntry(entry),
      { threshold, root, rootMargin }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [node, threshold, root, rootMargin, frozen]);

  return {
    ref,
    isIntersecting: entry?.isIntersecting ?? false,
    entry,
  };
}
