"use client";

import React, { useState } from 'react';
import TradingChart from './TradingChart';
import PriceTicker from './PriceTicker';

interface ChartWidgetProps {
  tokenAddress: string;
  tokenSymbol?: string;
  height?: number;
  showTimeframes?: boolean;
  showPriceTicker?: boolean;
  className?: string;
  chainId?: string; // e.g. 'ethereum', 'bsc', 'solana'
}

const TIMEFRAMES = [
  { id: '1m', label: '1m' },
  { id: '5m', label: '5m' },
  { id: '15m', label: '15m' },
  { id: '30m', label: '30m' },
  { id: '1h', label: '1H' },
  { id: '4h', label: '4H' },
  { id: '1d', label: '1D' },
] as const;

export const ChartWidget: React.FC<ChartWidgetProps> = ({
  tokenAddress,
  tokenSymbol,
  height = 400,
  showTimeframes = true,
  showPriceTicker = true,
  className = '',
  chainId = 'ethereum',
}) => {
  const [activeInterval, setActiveInterval] = useState<'1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d'>('5m');

  return (
    <div className={`chart-widget ${className}`}>
      {/* Price Ticker */}
      {showPriceTicker && (
        <PriceTicker 
          tokenAddress={tokenAddress} 
          tokenSymbol={tokenSymbol}
        />
      )}

      {/* Timeframe Selector */}
      {showTimeframes && (
        <div className="chart-timeframes">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.id}
              className={`timeframe-btn ${activeInterval === tf.id ? 'active' : ''}`}
              onClick={() => setActiveInterval(tf.id)}
            >
              {tf.label}
            </button>
          ))}
        </div>
      )}

      {/* Chart */}
      <TradingChart
        tokenAddress={tokenAddress}
        interval={activeInterval}
        height={height}
        chainId={chainId}
      />
    </div>
  );
};

export default ChartWidget;
