# Performance Optimization Guide

This document outlines the performance optimizations implemented in this codebase and best practices for maintaining optimal performance.

## Table of Contents
1. [Bundle Size Optimizations](#bundle-size-optimizations)
2. [Load Time Optimizations](#load-time-optimizations)
3. [Runtime Performance](#runtime-performance)
4. [React-Specific Optimizations](#react-specific-optimizations)
5. [Monitoring & Measurement](#monitoring--measurement)

---

## Bundle Size Optimizations

### Code Splitting

The application uses dynamic imports to split code into smaller chunks:

```typescript
// Lazy load routes - only downloaded when needed
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));
```

**Benefits:**
- Smaller initial bundle (faster first load)
- Users only download code they actually use
- Better caching (unchanged chunks stay cached)

### Tree Shaking

Vite automatically tree-shakes unused code. To ensure it works:

```typescript
// ✅ Good - allows tree shaking
import { debounce } from './utils/performance';

// ❌ Bad - imports everything
import * as utils from './utils/performance';
```

### Vendor Chunking

Large dependencies are split into separate chunks in `vite.config.ts`:

```typescript
manualChunks: {
  'vendor-react': ['react', 'react-dom'],
  // Add more as your app grows:
  // 'vendor-charts': ['recharts', 'd3'],
}
```

### Analyzing Bundle Size

Run the bundle analyzer to identify large dependencies:

```bash
npm run build:analyze
```

This generates a visual report at `dist/stats.html`.

---

## Load Time Optimizations

### Resource Hints

The HTML includes resource hints for faster loading:

```html
<!-- Preconnect to external origins -->
<link rel="preconnect" href="https://fonts.googleapis.com" />

<!-- DNS prefetch for resources loaded later -->
<link rel="dns-prefetch" href="https://api.example.com" />

<!-- Preload critical assets -->
<link rel="preload" href="/critical-font.woff2" as="font" crossorigin />
```

### Compression

Build output is compressed with both Gzip and Brotli:

```typescript
// vite.config.ts
compression({ algorithm: 'gzip', ext: '.gz' }),
compression({ algorithm: 'brotliCompress', ext: '.br' }),
```

Configure your server to serve compressed files when supported.

### Image Optimization

Images use lazy loading and optimized formats:

```tsx
<img
  src={src}
  alt={alt}
  loading="lazy"           // Native lazy loading
  decoding="async"         // Non-blocking decode
/>
```

For production, consider:
- Using WebP/AVIF formats
- Responsive images with `srcset`
- Image CDN services (Cloudinary, imgix)

### Critical CSS

Inline critical CSS in the HTML head for faster first paint:

```html
<style>
  /* Minimal styles for above-the-fold content */
  #root:empty::before { content: 'Loading...'; }
</style>
```

---

## Runtime Performance

### Debouncing & Throttling

Use debouncing for user input and throttling for scroll/resize:

```typescript
import { useDebouncedValue } from './hooks/useDebouncedValue';

// Debounce search input
const debouncedSearch = useDebouncedValue(searchTerm, 300);

// Use in API call
useEffect(() => {
  if (debouncedSearch) fetchResults(debouncedSearch);
}, [debouncedSearch]);
```

### Intersection Observer

Lazy load content when it enters the viewport:

```typescript
import { useIntersectionObserver } from './hooks/useIntersectionObserver';

function LazyComponent() {
  const { ref, isIntersecting } = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: '100px',
  });

  return (
    <div ref={ref}>
      {isIntersecting ? <HeavyContent /> : <Placeholder />}
    </div>
  );
}
```

### Web Workers

Offload heavy computations to web workers:

```typescript
// Heavy computation in worker
const worker = new Worker(new URL('./worker.ts', import.meta.url));
worker.postMessage(largeDataset);
worker.onmessage = (e) => setResult(e.data);
```

---

## React-Specific Optimizations

### Memoization

Use `React.memo` for components that receive the same props:

```typescript
const DataCard = React.memo(function DataCard({ item }) {
  return <div>{item.name}</div>;
});
```

### useCallback & useMemo

Stabilize callbacks and memoize expensive computations:

```typescript
// Memoize callback to prevent child re-renders
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

// Memoize expensive computation
const sortedItems = useMemo(() => {
  return items.sort((a, b) => a.name.localeCompare(b.name));
}, [items]);
```

### useTransition (React 18)

Mark non-urgent updates as transitions:

```typescript
const [isPending, startTransition] = useTransition();

const handleFilter = (value) => {
  setInputValue(value);           // Urgent: update input
  startTransition(() => {
    setFilteredList(filter(list)); // Non-urgent: can be interrupted
  });
};
```

### Virtualization

For long lists, use virtualization:

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={400}
  itemCount={10000}
  itemSize={35}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>{items[index].name}</div>
  )}
</FixedSizeList>
```

### Route Preloading

Preload routes on hover for perceived instant navigation:

```typescript
<button
  onClick={() => navigate('dashboard')}
  onMouseEnter={() => import('./pages/Dashboard')}
>
  Dashboard
</button>
```

---

## Monitoring & Measurement

### Web Vitals

Monitor Core Web Vitals (LCP, FID, CLS):

```typescript
import { onLCP, onFID, onCLS } from 'web-vitals';

onLCP(console.log);
onFID(console.log);
onCLS(console.log);
```

### Performance Profiling

Use React DevTools Profiler to identify slow renders:
1. Open React DevTools
2. Go to "Profiler" tab
3. Record a session
4. Analyze component render times

### Lighthouse

Run Lighthouse audits regularly:

```bash
npx lighthouse http://localhost:5173 --view
```

Target scores:
- Performance: 90+
- Accessibility: 100
- Best Practices: 100
- SEO: 100

### Custom Performance Marks

Add custom performance marks for critical paths:

```typescript
performance.mark('data-fetch-start');
await fetchData();
performance.mark('data-fetch-end');
performance.measure('Data Fetch', 'data-fetch-start', 'data-fetch-end');
```

---

## Checklist

### Before Deployment
- [ ] Run `npm run build:analyze` to check bundle size
- [ ] Verify no large dependencies are in main bundle
- [ ] Test on slow 3G network throttling
- [ ] Run Lighthouse audit
- [ ] Check Core Web Vitals

### Code Review
- [ ] New dependencies justified and tree-shakeable
- [ ] Images optimized and lazy-loaded
- [ ] Heavy components lazy-loaded
- [ ] Event handlers debounced/throttled where appropriate
- [ ] Lists with 100+ items use virtualization
- [ ] `React.memo` used for pure components receiving stable props

---

## Resources

- [web.dev Performance](https://web.dev/performance/)
- [React Performance](https://react.dev/learn/render-and-commit)
- [Vite Optimization](https://vitejs.dev/guide/build.html)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
