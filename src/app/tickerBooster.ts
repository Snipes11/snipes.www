/**
 * Ticker Booster Components Index
 * Central export file for all Ticker Booster components and utilities
 */

// Configuration
export { CATEGORIES, getCategoryById, getCategoryColor, getCategoryIcon } from './config/categories';
export type { Category } from './config/categories';

// UI Components
export { default as CategoryFilter } from './components/ui/CategoryFilter';
export { default as CategoryBadge } from './components/ui/CategoryBadge';
export { default as TrendingIndicator } from './components/ui/TrendingIndicator';
export { default as PriceMovement } from './components/ui/PriceMovement';
export { default as NewTokenBadge } from './components/ui/NewTokenBadge';
export { default as EnhancedTokenCard } from './components/ui/EnhancedTokenCard';

// Utilities
export {
  formatNumber,
  formatTokenPrice,
  calculateDisplayTrendingScore,
  isNewToken,
  getPriceDirection,
  truncateAddress,
  formatRelativeTime,
} from './utils/tokenHelpers';

// Hooks
export { useDebounce } from './utils/useDebounce';
export {
  useTokensByCategory,
  fetchTokensByCategory,
  fetchTrendingTokens,
  fetchTopTokens,
  fetchNewTokens,
  fetchAITokens,
  fetchMemeTokens,
  fetchGameFiTokens,
  fetchBlockchainTokens,
  fetchUtilityTokens,
} from './utils/useTokensByCategory';

// Re-export default
export { default } from './utils/useTokensByCategory';
