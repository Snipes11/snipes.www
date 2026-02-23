/**
 * Category Configuration for Ticker Booster
 * Defines all token categories with icons, colors, and metadata
 */

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
}

export const CATEGORIES: Category[] = [
  { 
    id: 'Trending', 
    name: 'Trending', 
    icon: '🔥', 
    color: '#ff5252',
    description: 'Hot tokens with high activity'
  },
  { 
    id: 'Top', 
    name: 'Top', 
    icon: '👑', 
    color: '#ffd700',
    description: 'Highest valued tokens'
  },
  { 
    id: 'New', 
    name: 'New', 
    icon: '🆕', 
    color: '#4caf50',
    description: 'Recently listed tokens'
  },
  { 
    id: 'AI', 
    name: 'AI', 
    icon: '🤖', 
    color: '#667eea',
    description: 'AI-powered tokens'
  },
  { 
    id: 'Meme', 
    name: 'Meme', 
    icon: '🐕', 
    color: '#f093fb',
    description: 'Community meme tokens'
  },
  { 
    id: 'GameFi', 
    name: 'GameFi', 
    icon: '🎮', 
    color: '#4facfe',
    description: 'Gaming & metaverse tokens'
  },
  { 
    id: 'Blockchain', 
    name: 'Blockchain', 
    icon: '⛓️', 
    color: '#43e97b',
    description: 'Blockchain infrastructure'
  },
  { 
    id: 'Utility', 
    name: 'Utility', 
    icon: '🔧', 
    color: '#90a4ae',
    description: 'Utility & service tokens'
  }
];

export const getCategoryById = (id: string): Category | undefined => {
  return CATEGORIES.find(cat => cat.id.toLowerCase() === id.toLowerCase());
};

export const getCategoryColor = (id: string): string => {
  const category = getCategoryById(id);
  return category?.color || '#90a4ae';
};

export const getCategoryIcon = (id: string): string => {
  const category = getCategoryById(id);
  return category?.icon || '📊';
};
