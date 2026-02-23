/**
 * Charts Export Index
 * Centralized exports for easy importing
 */

// Chart Components
export { TradingChart } from './components/charts/TradingChart';
export { ChartWidget } from './components/charts/ChartWidget';
export { GuardisChart } from './components/charts/GuardisChart';
export { PriceTicker } from './components/charts/PriceTicker';

// Enhanced Components with Charts
export { EnhancedTokenCardWithChart } from './components/ui/EnhancedTokenCardWithChart';

// Hooks
export { useTokenPrice, useChartData } from './utils/useTokenPrice';

// Types
export type { } from './components/charts/TradingChart';

/**
 * Quick Import Examples:
 * 
 * // Using Guardis Charts (temporary solution)
 * import { GuardisChart } from '@/app/charts';
 * <GuardisChart tokenAddress={tokenAddress} />
 * 
 * // Using Custom Charts (when ready)
 * import { ChartWidget } from '@/app/charts';
 * <ChartWidget tokenAddress={tokenAddress} />
 * 
 * // Easy switching between chart providers
 * const USE_GUARDIS_CHARTS = true; // Change to false when ready to switch
 * 
 * function MyComponent() {
 *   return USE_GUARDIS_CHARTS ? 
 *     <GuardisChart tokenAddress={tokenAddress} /> :
 *     <ChartWidget tokenAddress={tokenAddress} />;
 * }
 */
