/**
 * Charts Export Index
 * Centralized exports for easy importing
 */

// Chart Components
export { TradingChart } from './components/charts/TradingChart';
export { ChartWidget } from './components/charts/ChartWidget';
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
 * // Using TradingChart (primary chart component)
 * import { TradingChart } from '@/app/charts';
 * <TradingChart tokenAddress={tokenAddress} />
 * 
 * // Using ChartWidget
 * import { ChartWidget } from '@/app/charts';
 * <ChartWidget tokenAddress={tokenAddress} />
 */
