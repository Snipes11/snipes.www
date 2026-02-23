/**
 * Token Utility Helper Functions
 * Common functions for token data processing and display
 */

/**
 * Format large numbers with K, M, B suffixes
 * @param num - The number to format
 * @returns Formatted string (e.g., "1.2M", "500K")
 */
export const formatNumber = (num: number | string | null | undefined): string => {
  const value = typeof num === 'string' ? parseFloat(num) : num;
  
  if (!value || value === 0 || isNaN(value)) return '0';
  
  const absNum = Math.abs(value);
  
  if (absNum >= 1e9) {
    return (value / 1e9).toFixed(1) + 'B';
  } else if (absNum >= 1e6) {
    return (value / 1e6).toFixed(1) + 'M';
  } else if (absNum >= 1e3) {
    return (value / 1e3).toFixed(1) + 'K';
  }
  
  return value.toFixed(2);
};

/**
 * Calculate trending score for display purposes
 * Based on volume, price change, transactions, and recency
 */
export const calculateDisplayTrendingScore = (token: any): number => {
  const createdAt = new Date(token.created_at || token.pair_created_at);
  const now = new Date();
  const hoursOld = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  
  const volume = token.volume?.h24 || 0;
  const priceChange = Math.abs(token.price_change?.h24 || 0);
  const txnsBuys = (token.txns?.h24?.buys || 0);
  const txnsSells = (token.txns?.h24?.sells || 0);
  const txns = txnsBuys + txnsSells;
  
  // Recency multiplier: newer tokens get higher scores
  const recencyMultiplier = Math.max(0.1, 1 - (hoursOld / 168));
  
  // Component scores
  const volumeScore = Math.min(volume / 1000000, 10);
  const priceScore = Math.min(priceChange / 10, 5);
  const txnScore = Math.min(txns / 1000, 3);
  
  // Weighted calculation
  return (volumeScore * 3 + priceScore * 2 + txnScore * 1) * recencyMultiplier;
};

/**
 * Check if a token is newly listed (within threshold hours)
 */
export const isNewToken = (createdAt: string | Date, thresholdHours: number = 24): boolean => {
  const hoursOld = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
  return hoursOld <= thresholdHours;
};

/**
 * Format token price with appropriate decimal places
 */
export const formatTokenPrice = (price: number | string | null | undefined): string => {
  const value = typeof price === 'string' ? parseFloat(price) : price;
  
  if (!value || value === 0 || isNaN(value)) return '0.000000';
  
  if (value >= 1) {
    return value.toFixed(2);
  } else if (value >= 0.01) {
    return value.toFixed(4);
  } else {
    return value.toFixed(6);
  }
};

/**
 * Get price movement direction
 */
export const getPriceDirection = (change: number): 'up' | 'down' | 'neutral' => {
  if (change > 0) return 'up';
  if (change < 0) return 'down';
  return 'neutral';
};

/**
 * Truncate address for display
 */
export const truncateAddress = (address: string, startChars: number = 6, endChars: number = 4): string => {
  if (!address || address.length <= startChars + endChars) return address;
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

/**
 * Format date relative to now (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: string | Date): string => {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return new Date(date).toLocaleDateString();
};
