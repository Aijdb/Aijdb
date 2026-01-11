import React, { useMemo, useState } from 'react';

/**
 * Dashboard Page - Lazy loaded for code splitting
 * 
 * This page is only loaded when the user navigates to it,
 * reducing the initial bundle size.
 */
function Dashboard() {
  const [data] = useState(() => generateMockData(100));
  const [sortBy, setSortBy] = useState<'name' | 'value'>('name');

  // PERFORMANCE: Memoize expensive sorting operation
  const sortedData = useMemo(() => {
    console.time('Sort operation');
    const sorted = [...data].sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return b.value - a.value;
    });
    console.timeEnd('Sort operation');
    return sorted;
  }, [data, sortBy]);

  return (
    <div className="page">
      <h2>📊 Dashboard</h2>
      <p>This page was lazy-loaded using React.lazy() and code splitting.</p>
      
      <div style={{ margin: '1rem 0' }}>
        <label htmlFor="sort-select">Sort by: </label>
        <select
          id="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'name' | 'value')}
          style={{ padding: '0.5rem', marginLeft: '0.5rem' }}
        >
          <option value="name">Name</option>
          <option value="value">Value (High to Low)</option>
        </select>
      </div>

      <div className="data-grid" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1rem',
        marginTop: '1rem'
      }}>
        {sortedData.slice(0, 20).map((item) => (
          <DataCard key={item.id} item={item} />
        ))}
      </div>

      <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
        Showing 20 of {data.length} items (useMemo prevents re-sorting on every render)
      </p>
    </div>
  );
}

// PERFORMANCE: Memoize card component to prevent unnecessary re-renders
const DataCard = React.memo(function DataCard({ 
  item 
}: { 
  item: { id: number; name: string; value: number } 
}) {
  return (
    <div style={{
      padding: '1rem',
      background: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef'
    }}>
      <h4 style={{ margin: 0, color: '#495057' }}>{item.name}</h4>
      <p style={{ margin: '0.5rem 0 0', color: '#6c757d' }}>
        Value: <strong>{item.value}</strong>
      </p>
    </div>
  );
});

// Generate mock data
function generateMockData(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${String(i + 1).padStart(3, '0')}`,
    value: Math.floor(Math.random() * 1000),
  }));
}

export default Dashboard;
