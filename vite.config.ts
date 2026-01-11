import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import compression from 'vite-plugin-compression';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Gzip compression for production builds
    compression({
      algorithm: 'gzip',
      ext: '.gz',
      threshold: 1024, // Only compress files larger than 1KB
    }),
    // Brotli compression (better compression ratio)
    compression({
      algorithm: 'brotliCompress',
      ext: '.br',
      threshold: 1024,
    }),
    // Bundle analyzer - only in analyze mode
    mode === 'analyze' &&
      visualizer({
        open: true,
        filename: 'dist/stats.html',
        gzipSize: true,
        brotliSize: true,
      }),
  ].filter(Boolean),

  build: {
    // Target modern browsers for smaller bundles
    target: 'es2020',
    
    // Minification settings
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info'],
      },
      mangle: {
        safari10: true,
      },
    },

    // Code splitting configuration
    rollupOptions: {
      output: {
        // Manual chunk splitting for optimal caching
        manualChunks: {
          // Vendor chunks - separate frequently updated code from dependencies
          'vendor-react': ['react', 'react-dom'],
          // Add other vendor chunks as needed:
          // 'vendor-utils': ['lodash-es', 'date-fns'],
          // 'vendor-ui': ['@mui/material', '@emotion/react'],
        },
        // Optimize chunk file names for caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },

    // Generate source maps only for error tracking services
    sourcemap: false,
    
    // Warn on large chunks
    chunkSizeWarningLimit: 500,

    // CSS code splitting
    cssCodeSplit: true,
  },

  // Optimize dependencies pre-bundling
  optimizeDeps: {
    include: ['react', 'react-dom'],
    // Exclude large dependencies that are already ESM
    exclude: [],
  },

  // Enable CSS modules
  css: {
    modules: {
      localsConvention: 'camelCase',
    },
    devSourcemap: true,
  },

  // Performance optimizations for dev server
  server: {
    // Enable HTTP/2 for faster loading
    https: false,
    // Pre-transform dependencies for faster cold starts
    warmup: {
      clientFiles: ['./src/main.tsx', './src/App.tsx'],
    },
  },
}));
