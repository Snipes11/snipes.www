"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { createChart, IChartApi, ISeriesApi, AreaData, Time } from "lightweight-charts";
import { Holding } from "../../utils/usePortfolio";

interface PortfolioChartProps {
  holdings: Holding[];
}

const TIMEFRAMES = [
  { label: "24h", days: 1 },
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "60d", days: 60 },
  { label: "90d", days: 90 },
  { label: "All", days: 365 },
];

export default function PortfolioChart({ holdings }: PortfolioChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const [activeDays, setActiveDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize chart once
  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 220,
      layout: {
        background: { color: "transparent" },
        textColor: "#9ca3af",
      },
      grid: {
        vertLines: { color: "transparent" },
        horzLines: { color: "#1f2937" },
      },
      rightPriceScale: {
        borderColor: "transparent",
        textColor: "#9ca3af",
        scaleMargins: { top: 0.1, bottom: 0.1 },
      },
      timeScale: {
        borderColor: "transparent",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: { mode: 1 },
      handleScroll: false,
      handleScale: false,
    });

    const series = chart.addAreaSeries({
      lineColor: "#10b981",
      topColor: "rgba(16, 185, 129, 0.3)",
      bottomColor: "rgba(16, 185, 129, 0.0)",
      lineWidth: 2,
      priceFormat: { type: "price", precision: 2, minMove: 0.01 },
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const handleResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, []);

  const fetchChartData = useCallback(async () => {
    if (!seriesRef.current) return;
    if (holdings.length === 0) {
      seriesRef.current.setData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/portfolio/chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          holdings: holdings.map((h) => ({ coinId: h.coinId, amount: h.amount })),
          days: activeDays,
        }),
      });
      const data = await res.json();

      if (data.success && data.prices.length > 0) {
        const chartData: AreaData[] = data.prices.map((p: { time: number; value: number }) => ({
          time: Math.floor(p.time / 1000) as Time,
          value: p.value,
        }));
        seriesRef.current.setData(chartData);
        chartRef.current?.timeScale().fitContent();
      }
    } catch (err: any) {
      setError("Failed to load chart");
    } finally {
      setLoading(false);
    }
  }, [holdings, activeDays]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  return (
    <div className="space-y-3">
      {/* Chart container */}
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-lg z-10">
            <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {error && !loading && holdings.length > 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
            {error}
          </div>
        )}
        {holdings.length === 0 && (
          <div className="flex items-center justify-center h-[220px] text-gray-500 text-sm">
            Add holdings to see your portfolio chart
          </div>
        )}
        <div ref={containerRef} className={holdings.length === 0 ? "hidden" : ""} />
      </div>

      {/* Timeframe selector */}
      <div className="flex gap-1">
        {TIMEFRAMES.map((tf) => (
          <button
            key={tf.label}
            onClick={() => setActiveDays(tf.days)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              activeDays === tf.days
                ? "bg-gray-200 text-gray-900"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tf.label}
          </button>
        ))}
      </div>
    </div>
  );
}
