"use client";

import React from 'react';
import { CATEGORIES, type Category } from '@/app/config/categories';

interface CategoryFilterProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  className?: string;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
  activeCategory, 
  onCategoryChange,
  className = ''
}) => {
  return (
    <div className={`category-filter ${className}`}>
      {CATEGORIES.map((category: Category) => {
        const isActive = activeCategory === category.id;
        
        return (
          <button
            key={category.id}
            className={`category-button ${isActive ? 'active' : ''}`}
            onClick={() => onCategoryChange(category.id)}
            style={{ 
              backgroundColor: isActive ? category.color : 'transparent',
              borderColor: category.color,
              color: isActive ? 'white' : category.color
            }}
            title={category.description}
          >
            <span className="category-icon">{category.icon}</span>
            <span className="category-name">{category.name}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
