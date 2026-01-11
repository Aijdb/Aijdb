# Performance Optimized Web Application

A modern React application template with comprehensive performance optimizations built-in.

## Features

### Bundle Size Optimizations
- **Code Splitting** - Routes are lazy-loaded with `React.lazy()`
- **Tree Shaking** - Vite automatically removes unused code
- **Vendor Chunking** - Dependencies split into cacheable chunks
- **Compression** - Gzip and Brotli compression for production builds

### Load Time Optimizations
- **Route Preloading** - Components preload on hover
- **Resource Hints** - Preconnect and DNS prefetch for external resources
- **Image Lazy Loading** - Images load only when entering viewport
- **Critical CSS** - Inline styles prevent FOUC

### Runtime Performance
- **Debouncing** - User inputs are debounced to reduce re-renders
- **Memoization** - Expensive computations cached with `useMemo`
- **Intersection Observer** - Efficient viewport detection
- **React 18 Transitions** - Non-blocking state updates

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Analyze bundle size
npm run build:analyze
```

## Project Structure

```
src/
├── components/       # Reusable UI components
├── hooks/           # Performance-optimized custom hooks
│   ├── useDebouncedValue.ts
│   ├── useIntersectionObserver.ts
│   └── useMemoizedValue.ts
├── pages/           # Lazy-loaded route components
├── utils/           # Performance utilities
│   ├── performance.ts
│   └── lazyImport.ts
├── App.tsx          # Main app with code splitting
└── main.tsx         # Entry point with web vitals
```

## Performance Hooks

```typescript
// Debounce values (search inputs, form fields)
const debouncedSearch = useDebouncedValue(searchTerm, 300);

// Lazy load when visible (images, heavy components)
const { ref, isIntersecting } = useIntersectionObserver();

// Memoize expensive computations
const result = useMemoizedComputation(expensiveFunction);
```

## Performance Utilities

```typescript
import { debounce, throttle, memoize } from '@utils';

// Debounce API calls
const search = debounce(fetchResults, 300);

// Throttle scroll handlers
const onScroll = throttle(handleScroll, 100);

// Memoize pure functions
const calculate = memoize(expensiveCalculation);
```

## Documentation

See [PERFORMANCE.md](./PERFORMANCE.md) for comprehensive performance guidelines and best practices.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run build:analyze` | Build with bundle analyzer |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Performance Targets

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.5s
- **Bundle Size (gzipped)**: < 50KB initial

---

## About

- 👋 Hi, I'm @Aijdb Jon Berger
- 👀 I'm interested in Real Estate and Sports
- 🌱 I'm currently learning about the future
- 💞️ I'm looking to collaborate on building Agents
- 📫 How to reach me jon@empoweredx.co
- ⚡ Fun fact: two of my sons were HS All American Football Players
