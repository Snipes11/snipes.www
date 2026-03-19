/**
 * Chart Configuration
 * Uses the built-in TradingChart (lightweight-charts) component
 */

export const CHART_CONFIG = {
  // Chart provider — using custom lightweight-charts component
  provider: 'custom' as const,

  // Custom chart settings
  custom: {
    height: 600,
    showTimeframes: true,
    showPriceTicker: true,
    defaultInterval: '5m' as const,
  },
};

/**
 * Usage:
 *
 * import { TradingChart } from '@/app/components/charts';
 * import { CHART_CONFIG } from '@/app/config/chartConfig';
 *
 * <TradingChart
 *   tokenAddress="token_address_here"
 *   interval={CHART_CONFIG.custom.defaultInterval}
 *   height={CHART_CONFIG.custom.height}
 * />
 */

export default CHART_CONFIG;