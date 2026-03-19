"use client";

import React from 'react';
import { TradingChart } from './TradingChart';

/**
 * Legacy chart component wrapper - delegates to TradingChart.
 * (lightweight-charts candlestick chart with Socket.IO live updates).
 * Kept for file-name backward compatibility; prefer importing TradingChart directly.
 */
interface GuardisChartProps {
  tokenAddress: string;
  height?: number;
  interval?: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
  theme?: 'dark' | 'light';
  chainId?: string;
}

export const GuardisChart: React.FC<GuardisChartProps> = ({
  tokenAddress,
  height = 600,
  interval = '5m',
  chainId = 'solana',
}) => {
  return (
    <TradingChart
      tokenAddress={tokenAddress}
      interval={interval}
      height={height}
      chainId={chainId}
    />
  );
};

export default GuardisChart;
