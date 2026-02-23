"use client";

import React from 'react';

interface TrendingIndicatorProps {
  score: number;
  isVisible?: boolean;
  className?: string;
}

export const TrendingIndicator: React.FC<TrendingIndicatorProps> = ({ 
  score, 
  isVisible = true,
  className = ''
}) => {
  if (!isVisible || !score || score <= 0) return null;
  
  // Normalize score to 0-1 range for visual intensity
  const intensity = Math.min(score / 10, 1);
  
  return (
    <div 
      className={`trending-indicator ${className}`}
      style={{ 
        opacity: 0.3 + (intensity * 0.7),
        animationDuration: `${2 - intensity}s`
      }}
    >
      <span className="trending-icon">🔥</span>
      <span className="trending-score">{score.toFixed(1)}</span>
    </div>
  );
};

export default TrendingIndicator;
