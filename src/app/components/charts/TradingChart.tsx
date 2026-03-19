"use client";

import React, { useEffect, useRef } from 'react';
import '@/app/styles/charts.css';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  Time,
} from 'lightweight-charts';
import { useCandles } from '@/hooks/useCandles';

interface TradingChartProps {
  tokenAddress: string;
  interval?: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
  height?: number;
  className?: string;
  chainId?: string; // e.g. 'ethereum', 'bsc', 'solana'
}

export const TradingChart: React.FC<TradingChartProps> = ({
  tokenAddress,
  interval = '5m',
  height = 400,
  className = '',
  chainId = 'ethereum',
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  // Live candle data via Socket.IO with REST fallback
  const { candles, isLoading: loading, isConnected, refetch } = useCandles({
    chain: chainId,
    address: tokenAddress,
    interval,
  });

  // ── Chart creation (once per tokenAddress/height change) ─────────────────
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { color: '#1a1a1a' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#2a2e39' },
        horzLines: { color: '#2a2e39' },
      },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: '#2a2e39' },
      timeScale: {
        borderColor: '#2a2e39',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    candlestickSeriesRef.current = chart.addCandlestickSeries({
      upColor: '#00ff88',
      downColor: '#ff4444',
      borderDownColor: '#ff4444',
      borderUpColor: '#00ff88',
      wickDownColor: '#ff4444',
      wickUpColor: '#00ff88',
    });

    volumeSeriesRef.current = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartRef.current = null;
      candlestickSeriesRef.current = null;
      volumeSeriesRef.current = null;
    };
  }, [tokenAddress, height]);

  // ── Push candle data into chart whenever it changes ──────────────────────
  useEffect(() => {
    if (!candles.length) return;
    if (!candlestickSeriesRef.current || !volumeSeriesRef.current) return;

    const candleData = candles.map(c => ({
      time: c.time as Time,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    const volumeData = candles.map(c => ({
      time: c.time as Time,
      value: c.volume,
      color: c.close >= c.open ? '#00ff8844' : '#ff444444',
    }));

    candlestickSeriesRef.current.setData(candleData);
    volumeSeriesRef.current.setData(volumeData);
    chartRef.current?.timeScale().fitContent();
  }, [candles]);

  const noData = !loading && candles.length === 0;

  return (
    <div className={`trading-chart ${className}`}>
      {/* Live indicator */}
      {isConnected && !loading && (
        <div className="flex items-center gap-1.5 px-2 py-1 text-xs text-green-400 absolute top-2 right-2 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Live
        </div>
      )}

      <div
        ref={chartContainerRef}
        className="chart-container"
        style={{ position: 'relative' }}
      />

      {loading && (
        <div className="chart-loading">
          <div className="spinner" />
          <span>Loading chart...</span>
        </div>
      )}

      {noData && (
        <div className="chart-error flex flex-col items-center justify-center h-full text-center p-8">
          <div className="mb-4 text-4xl">📊</div>
          <div className="text-red-400 text-lg font-semibold mb-2">Chart Temporarily Unavailable</div>
          <div className="text-gray-400 mb-4 max-w-md">
            No chart data available for this token yet.
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => refetch()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm transition-colors"
            >
              🔄 Retry Chart
            </button>
          </div>

          <div className="mt-4 text-xs text-gray-500 max-w-sm">
            💡 New tokens may take several minutes to appear on DEX platforms after creation
          </div>
        </div>
      )}
    </div>
  );
};

export default TradingChart;
