"use client";

import React, { useEffect, useRef, useState } from 'react';
import '@/app/styles/charts.css';
import { 
  createChart, 
  IChartApi, 
  ISeriesApi,
  CandlestickData,
  HistogramData,
  Time,
  CandlestickSeriesPartialOptions,
  HistogramSeriesPartialOptions
} from 'lightweight-charts';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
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
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#2a2e39',
      },
      timeScale: {
        borderColor: '#2a2e39',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#00ff88',
      downColor: '#ff4444',
      borderDownColor: '#ff4444',
      borderUpColor: '#00ff88',
      wickDownColor: '#ff4444',
      wickUpColor: '#00ff88',
    });

    candlestickSeriesRef.current = candlestickSeries;

    // Add volume series
    const volumeSeries = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    });

    volumeSeriesRef.current = volumeSeries;

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    // Fetch and load data
    loadChartData();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [tokenAddress, interval, height]);

  const loadChartData = async () => {
    try {
      setLoading(true);
      setError(null);

      let data: any = null;

      // Fetch chart data — CoinGecko first, Guardis fallback (handled server-side)
      try {
        const response = await fetch(
          `/api/charts/${tokenAddress}?interval=${interval}&limit=200&chain=${chainId}`
        );
        if (response.ok) {
          const json = await response.json();
          if (json.success && json.candles && json.candles.length > 0) {
            data = json;
          }
        }
      } catch (primaryErr) {
        console.warn('Chart API unavailable:', primaryErr);
      }

      if (!data || !data.candles || data.candles.length === 0) {
        const errorMessage = data?.message || 'No chart data available for this token yet';
        setError(errorMessage);
        setLoading(false);
        console.warn('📊 No chart data received:', { tokenAddress, interval });
        return;
      }

      // Set candlestick data
      const candleData = data.candles.map((candle: any) => ({
        time: candle.time as Time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      }));

      // Set volume data
      const volumeData = data.candles.map((candle: any) => ({
        time: candle.time as Time,
        value: candle.volume,
        color: candle.close >= candle.open ? '#00ff8844' : '#ff444444',
      }));

      if (candlestickSeriesRef.current && volumeSeriesRef.current) {
        candlestickSeriesRef.current.setData(candleData);
        volumeSeriesRef.current.setData(volumeData);

        // Fit chart to data
        if (chartRef.current) {
          chartRef.current.timeScale().fitContent();
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading chart data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load chart');
      setLoading(false);
    }
  };

  return (
    <div className={`trading-chart ${className}`}>
      <div 
        ref={chartContainerRef} 
        className="chart-container"
        style={{ position: 'relative' }}
      />
      {loading && (
        <div className="chart-loading">
          <div className="spinner"></div>
          <span>Loading chart...</span>
        </div>
      )}
      {error && (
        <div className="chart-error flex flex-col items-center justify-center h-full text-center p-8">
          <div className="mb-4 text-4xl">📊</div>
          <div className="text-red-400 text-lg font-semibold mb-2">Chart Temporarily Unavailable</div>
          <div className="text-gray-400 mb-4 max-w-md">{error}</div>
          
          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={loadChartData}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm transition-colors"
            >
              🔄 Retry Chart
            </button>
            <button
              onClick={() => window.open(`https://app.guardis.finance/solana/${tokenAddress}`, '_blank')}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white text-sm transition-colors"
            >
              📈 View on Guardis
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
