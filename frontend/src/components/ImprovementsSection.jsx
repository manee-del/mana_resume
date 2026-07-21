import React from 'react';

const ImprovementsSection = ({ improvements }) => {
  return (
    <div className="glass-panel animate-fade-in" style={{ height: '100%', animationDelay: '0.2s' }}>
      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
          <polyline points="17 6 23 6 23 12"></polyline>
        </svg>
        Key Improvements
      </h3>
      
      {improvements && improvements.length > 0 ? (
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {improvements.map((item, index) => (
            <li key={index} style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              gap: '12px',
              padding: '12px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
              <div style={{ marginTop: '2px', color: 'var(--primary-color)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>{item}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No recommendations available.</p>
      )}
    </div>
  );
};

export default ImprovementsSection;
