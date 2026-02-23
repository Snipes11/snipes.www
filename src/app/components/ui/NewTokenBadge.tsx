"use client";

import React from 'react';
import { isNewToken } from '@/app/utils/tokenHelpers';

interface NewTokenBadgeProps {
  createdAt: string | Date;
  threshold?: number; // Hours
  className?: string;
}

export const NewTokenBadge: React.FC<NewTokenBadgeProps> = ({ 
  createdAt, 
  threshold = 24,
  className = ''
}) => {
  if (!isNewToken(createdAt, threshold)) return null;
  
  return (
    <span className={`new-token-badge ${className}`}>
      NEW
    </span>
  );
};

export default NewTokenBadge;
