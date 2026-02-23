"use client";

import React from 'react';

interface GuardisChartProps {
  tokenAddress: string;
  height?: number;
  interval?: string;
  theme?: 'dark' | 'light';
}

export const GuardisChart: React.FC<GuardisChartProps> = ({
  tokenAddress,
  height = 600,
  interval = '5m',
  theme = 'dark'
}) => {
  const guardisUrl = `https://app.guardis.finance/chart/solana/${tokenAddress}?embed=true&theme=${theme}&interval=${interval}`;

  return (
    <div className="relative rounded-lg overflow-hidden" style={{ backgroundColor: '#1C1C22' }}>
      <iframe
        src={guardisUrl}
        className="w-full border-0 rounded-lg"
        style={{ height: `${height}px` }}
        title="Token Chart"
        allow="fullscreen"
        loading="lazy"
      />
      
      {/* Optional: Add a small indicator showing chart source */}
      <div className="absolute top-2 right-2 px-2 py-1 bg-black/50 rounded text-xs text-gray-300">
        Guardis Charts
      </div>
    </div>
  );
};

export default GuardisChart;

/**
 * Usage Examples:
 * 
 * // Basic usage
 * <GuardisChart tokenAddress="token_address_here" />
 * 
 * // Custom height and interval
 * <GuardisChart 
 *   tokenAddress="token_address_here" 
 *   height={500}
 *   interval="1h"
 * />
 * 
 * // When you're ready to switch to custom charts, just replace with:
 * <ChartWidget 
 *   tokenAddress="token_address_here" 
 *   height={500}
 *   showTimeframes={true}
 *   showPriceTicker={true}
 * />
 */