"use client";

import React from 'react';

interface CategoryBadgeProps {
  category: string;
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, className = '' }) => {
  if (!category) return null;

  // Simple badge without emoji
  const categoryColors: Record<string, string> = {
    trending: '#ff5252',
    top: '#ffd700',
    new: '#4caf50',
    ai: '#667eea',
    meme: '#f093fb',
    gamefi: '#4facfe',
    blockchain: '#43e97b',
    utility: '#90a4ae',
  };

  const color = categoryColors[category.toLowerCase()] || '#90a4ae';

  return (
    <span 
      className={`category-badge ${className}`}
      style={{ 
        backgroundColor: color,
        padding: '4px 8px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: 600,
        color: 'white',
        textTransform: 'uppercase',
      }}
    >
      {category}
    </span>
  );
};

export default CategoryBadge;
