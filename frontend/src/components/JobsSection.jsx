import React from 'react';

const JobsSection = ({ jobs, isLoading }) => {
  return (
    <div className="glass-panel animate-fade-in" style={{ height: '100%', animationDelay: '0.3s' }}>
      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem', color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        </svg>
        Market Opportunities
      </h3>
      
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <div className="loader" style={{ width: '30px', height: '30px', borderRadius: '50%', border: '2px solid var(--card-border)', borderTopColor: 'var(--success-color)', animation: 'spin 1s linear infinite' }}></div>
        </div>
      ) : jobs && jobs.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {jobs.map((jobText, index) => (
             <div key={index} style={{
               padding: '16px',
               background: 'linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
               borderRadius: '8px',
               border: '1px solid rgba(255,255,255,0.05)'
             }}>
               {/* Since DuckDuckGo tool returns text/snippets, we just render it simply. For a real app we'd parse the JSON. */}
               <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                 {jobText.length > 300 ? jobText.substring(0, 300) + '...' : jobText}
               </p>
             </div>
          ))}
        </div>
      ) : (
        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Upload a resume to see matching jobs.</p>
      )}
    </div>
  );
};

export default JobsSection;
