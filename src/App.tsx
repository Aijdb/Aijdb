import React, { Suspense, lazy, useState } from 'react';
import { useIntersectionObserver } from './hooks/useIntersectionObserver';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

// ============================================
// PERFORMANCE OPTIMIZATION: CODE SPLITTING
// ============================================
// Lazy load heavy components - they're only downloaded when needed
// This reduces initial bundle size significantly

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Settings = lazy(() => import('./pages/Settings'));

// Preload critical routes on hover for faster navigation
const preloadDashboard = () => import('./pages/Dashboard');
const preloadAnalytics = () => import('./pages/Analytics');

type Route = 'home' | 'dashboard' | 'analytics' | 'settings';

function App() {
  const [currentRoute, setCurrentRoute] = useState<Route>('home');
  const [searchTerm, setSearchTerm] = useState('');
  
  // ============================================
  // PERFORMANCE OPTIMIZATION: DEBOUNCING
  // ============================================
  // Debounce search input to avoid excessive re-renders
  const debouncedSearch = useDebouncedValue(searchTerm, 300);

  // Navigation handler
  const navigate = (route: Route) => setCurrentRoute(route);

  return (
    <div className="app">
      <header className="header">
        <h1>Performance Optimized App</h1>
        <nav className="nav">
          <button onClick={() => navigate('home')}>Home</button>
          <button
            onClick={() => navigate('dashboard')}
            onMouseEnter={preloadDashboard} // Preload on hover
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('analytics')}
            onMouseEnter={preloadAnalytics} // Preload on hover
          >
            Analytics
          </button>
          <button onClick={() => navigate('settings')}>Settings</button>
        </nav>
      </header>

      <main className="main">
        {/* Search with debouncing */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search (debounced)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {debouncedSearch && (
            <p className="search-result">Searching for: {debouncedSearch}</p>
          )}
        </div>

        {/* Suspense boundary for lazy-loaded components */}
        <Suspense fallback={<LoadingSpinner />}>
          {currentRoute === 'home' && <HomePage />}
          {currentRoute === 'dashboard' && <Dashboard />}
          {currentRoute === 'analytics' && <Analytics />}
          {currentRoute === 'settings' && <Settings />}
        </Suspense>
      </main>

      <footer className="footer">
        <p>Built with performance in mind 🚀</p>
      </footer>
    </div>
  );
}

// ============================================
// PERFORMANCE OPTIMIZATION: LAZY LOADING IMAGES
// ============================================
function HomePage() {
  return (
    <div className="home-page">
      <h2>Welcome to the Performance Demo</h2>
      <p>This app demonstrates various performance optimization techniques:</p>
      <ul className="features-list">
        <li>✅ Code splitting with React.lazy()</li>
        <li>✅ Route preloading on hover</li>
        <li>✅ Debounced search input</li>
        <li>✅ Intersection Observer for lazy loading</li>
        <li>✅ Optimized images with lazy loading</li>
        <li>✅ Memoization with useMemo/useCallback</li>
        <li>✅ Bundle optimization with Vite</li>
      </ul>
      
      {/* Lazy loaded images section */}
      <LazyImageGallery />
    </div>
  );
}

// Lazy load images when they come into viewport
function LazyImageGallery() {
  const images = [
    { id: 1, src: 'https://picsum.photos/400/300?random=1', alt: 'Random image 1' },
    { id: 2, src: 'https://picsum.photos/400/300?random=2', alt: 'Random image 2' },
    { id: 3, src: 'https://picsum.photos/400/300?random=3', alt: 'Random image 3' },
  ];

  return (
    <div className="image-gallery">
      <h3>Lazy Loaded Images (scroll to load)</h3>
      {images.map((image) => (
        <LazyImage key={image.id} src={image.src} alt={image.alt} />
      ))}
    </div>
  );
}

function LazyImage({ src, alt }: { src: string; alt: string }) {
  const { ref, isIntersecting } = useIntersectionObserver({
    threshold: 0.1,
    rootMargin: '100px', // Start loading 100px before visible
  });

  return (
    <div ref={ref} className="lazy-image-container">
      {isIntersecting ? (
        <img
          src={src}
          alt={alt}
          loading="lazy" // Native lazy loading as fallback
          decoding="async" // Non-blocking image decode
          className="lazy-image"
        />
      ) : (
        <div className="image-placeholder">Loading...</div>
      )}
    </div>
  );
}

export default App;
