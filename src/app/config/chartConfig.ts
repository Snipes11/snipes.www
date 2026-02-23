/**
 * Chart Configuration
 * Easy switching between chart providers
 */

export const CHART_CONFIG = {
  // Set to 'guardis' to use Guardis charts, 'custom' for your own charts
  provider: 'guardis' as 'guardis' | 'custom',
  
  // Guardis chart settings
  guardis: {
    baseUrl: 'https://app.guardis.finance/chart',
    defaultInterval: '5m',
    theme: 'dark',
    enableFallback: false
  },
  
  // Custom chart settings (for when you switch later)
  custom: {
    height: 600,
    showTimeframes: true,
    showPriceTicker: true,
    defaultInterval: '5m'
  },
  
  // Chart URLs for different providers
  urls: {
    guardis: (tokenAddress: string, interval = '5m', theme = 'dark') => 
      `https://app.guardis.finance/chart/solana/${tokenAddress}?embed=true&theme=${theme}&interval=${interval}`,
      
    tradingview: (tokenAddress: string) =>
      `https://www.tradingview.com/chart/?symbol=SOLANA:${tokenAddress}&theme=dark`
  }
};

/**
 * Helper function to get chart component based on config
 * This makes switching providers super easy later
 */
export const getChartUrl = (tokenAddress: string, options?: {
  interval?: string;
  theme?: string;
  provider?: 'guardis' | 'tradingview';
}) => {
  const provider = options?.provider || CHART_CONFIG.provider || 'guardis';
  const interval = options?.interval || CHART_CONFIG.guardis.defaultInterval;
  const theme = options?.theme || CHART_CONFIG.guardis.theme;
  
  switch (provider) {
    case 'guardis':
      return CHART_CONFIG.urls.guardis(tokenAddress, interval, theme);
    case 'custom':
      // When you implement custom charts, return your custom component here
      return null;
    default:
      return CHART_CONFIG.urls.guardis(tokenAddress, interval, theme);
  }
};

/**
 * Usage Examples:
 * 
 * // Get Guardis chart URL (current setup)
 * const chartUrl = getChartUrl(tokenAddress);
 * 
 * // Switch to custom charts later by changing CHART_CONFIG.provider to 'custom'
 * // Then update your components to check the provider:
 * 
 * {CHART_CONFIG.provider === 'guardis' ? (
 *   <iframe src={getChartUrl(tokenAddress)} />
 * ) : (
 *   <ChartWidget tokenAddress={tokenAddress} />
 * )}
 */

export default CHART_CONFIG;