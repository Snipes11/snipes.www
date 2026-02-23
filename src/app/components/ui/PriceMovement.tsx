"use client";

import React from 'react';

interface PriceMovementProps {
  change: number | null | undefined;
  showIcon?: boolean;
  className?: string;
}

export const PriceMovement: React.FC<PriceMovementProps> = ({ 
  change, 
  showIcon = true,
  className = ''
}) => {
  if (change === null || change === undefined || isNaN(change)) {
    return <span className={`price-neutral ${className}`}>--</span>;
  }
  
  const isPositive = change > 0;
  const isNegative = change < 0;
  const direction = isPositive ? 'positive' : isNegative ? 'negative' : 'neutral';
  
  return (
    <span className={`price-movement ${direction} ${className}`}>
      {showIcon && (
        <span className="price-arrow">
          {isPositive ? '↗' : isNegative ? '↘' : '→'}
        </span>
      )}
      <span className="price-value">
        {isPositive ? '+' : ''}{Math.abs(change).toFixed(2)}%
      </span>
    </span>
  );
};

export default PriceMovement;
