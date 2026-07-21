import React from 'react';

const ScoreSection = ({ score }) => {
  // Calculate stroke dash array for a circular progress bar
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let scoreColor = 'var(--success-color)';
  if (score < 50) scoreColor = '#ef4444';
  else if (score < 75) scoreColor = '#f59e0b';

  return (
    <div className="glass-panel animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', animationDelay: '0.1s' }}>
      <h3 style={{ marginBottom: '24px', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Overall Score</h3>
      
      <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="var(--card-border)"
            strokeWidth="12"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke={scoreColor}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
          />
        </svg>
        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--text-primary)', lineHeight: '1' }}>
            {score}
          </span>
          <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>/ 100</span>
        </div>
      </div>
    </div>
  );
};

export default ScoreSection;
