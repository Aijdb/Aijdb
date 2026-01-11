import React from 'react';

/**
 * Simple loading spinner component
 * Lightweight and CSS-only animation for better performance
 */
function LoadingSpinner() {
  return (
    <div className="loading-spinner">
      <div className="spinner" aria-label="Loading..." role="status" />
    </div>
  );
}

export default LoadingSpinner;
