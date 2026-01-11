import React, { useCallback, useState, useTransition } from 'react';

/**
 * Analytics Page - Demonstrates React 18 concurrent features
 * 
 * Uses useTransition for non-blocking state updates during
 * expensive rendering operations.
 */
function Analytics() {
  const [filter, setFilter] = useState('');
  const [isPending, startTransition] = useTransition();
  const [items] = useState(() => generateAnalyticsData(1000));
  const [filteredItems, setFilteredItems] = useState(items);

  // PERFORMANCE: Use useTransition for non-blocking filter updates
  const handleFilterChange = useCallback((value: string) => {
    setFilter(value);
    
    // Mark the filtering as a transition (lower priority)
    startTransition(() => {
      if (!value) {
        setFilteredItems(items);
      } else {
        const filtered = items.filter(item => 
          item.category.toLowerCase().includes(value.toLowerCase()) ||
          item.metric.toLowerCase().includes(value.toLowerCase())
        );
        setFilteredItems(filtered);
      }
    });
  }, [items]);

  return (
    <div className="page">
      <h2>📈 Analytics</h2>
      <p>This page demonstrates React 18's useTransition for smooth filtering.</p>
      
      <div style={{ margin: '1rem 0' }}>
        <input
          type="text"
          placeholder="Filter by category or metric..."
          value={filter}
          onChange={(e) => handleFilterChange(e.target.value)}
          style={{
            padding: '0.75rem 1rem',
            border: '2px solid #ddd',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '400px',
            fontSize: '1rem'
          }}
        />
        {isPending && (
          <span style={{ marginLeft: '1rem', color: '#666' }}>Filtering...</span>
        )}
      </div>

      <div style={{ 
        opacity: isPending ? 0.7 : 1,
        transition: 'opacity 0.2s ease'
      }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          marginTop: '1rem'
        }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              <th style={thStyle}>Category</th>
              <th style={thStyle}>Metric</th>
              <th style={thStyle}>Value</th>
              <th style={thStyle}>Change</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.slice(0, 50).map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={tdStyle}>{item.category}</td>
                <td style={tdStyle}>{item.metric}</td>
                <td style={tdStyle}>{item.value.toLocaleString()}</td>
                <td style={{
                  ...tdStyle,
                  color: item.change >= 0 ? '#28a745' : '#dc3545'
                }}>
                  {item.change >= 0 ? '+' : ''}{item.change}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
          Showing {Math.min(50, filteredItems.length)} of {filteredItems.length} results
          {filter && ` (filtered from ${items.length} total)`}
        </p>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '0.75rem',
  textAlign: 'left',
  fontWeight: 600,
  color: '#495057'
};

const tdStyle: React.CSSProperties = {
  padding: '0.75rem',
  color: '#6c757d'
};

const categories = ['Sales', 'Marketing', 'Support', 'Engineering', 'Product', 'Finance'];
const metrics = ['Revenue', 'Users', 'Sessions', 'Conversions', 'Tickets', 'Deployments'];

function generateAnalyticsData(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    category: categories[Math.floor(Math.random() * categories.length)],
    metric: metrics[Math.floor(Math.random() * metrics.length)],
    value: Math.floor(Math.random() * 100000),
    change: Math.floor(Math.random() * 40) - 20,
  }));
}

export default Analytics;
