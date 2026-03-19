"use client";

/**
 * TokenChart — Dexscreener-style candlestick chart
 *
 * Props:
 *   pair      — trading-pair identifier sent to the chart API (e.g. "ETH_USDC")
 *   interval  — candle resolution (default "1m")
 *   height    — canvas height in px (default 500)
 *   width     — canvas width in px; if omitted the container is used
 *
 * Data flow:
 *   1. REST  GET /api/charts?pair=<pair>&interval=<interval>  → initial bars
 *   2. Socket.IO  candle:update  → live last-bar update
 *   3. Socket.IO  candle:closed  → append new closed bar
 */

import { useEffect, useRef } from "react";
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  Time,
  ColorType,
  CrosshairMode,
} from "lightweight-charts";
import { getSocket } from "@/lib/socket";

// ─── Types ───────────────────────────────────────────────────────────────────

type Interval = "1m" | "5m" | "15m" | "30m" | "1h" | "4h" | "1d";

interface TokenChartProps {
  pair: string;
  interval?: Interval;
  height?: number;
  width?: number;
}

interface RawCandle {
  time: number | string;
  open: number | string;
  high: number | string;
  low: number | string;
  close: number | string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function normalise(c: RawCandle): CandlestickData {
  return {
    time: (typeof c.time === "number"
      ? c.time
      : Math.floor(new Date(c.time).getTime() / 1000)) as Time,
    open: Number(c.open),
    high: Number(c.high),
    low: Number(c.low),
    close: Number(c.close),
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TokenChart({
  pair,
  interval = "1m",
  height = 500,
  width,
}: TokenChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  // ── Create chart once per mount ──────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return;

    const resolvedWidth = width ?? containerRef.current.clientWidth ?? 900;

    const chart = createChart(containerRef.current, {
      width: resolvedWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "#1a1a1a" },
        textColor: "#d1d4dc",
      },
      grid: {
        vertLines: { color: "#2a2e39" },
        horzLines: { color: "#2a2e39" },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: "#2a2e39" },
      timeScale: {
        borderColor: "#2a2e39",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderVisible: false,
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
    });

    chartRef.current = chart;
    seriesRef.current = candleSeries;

    // Responsive resize observer
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        chart.applyOptions({ width: entries[0].contentRect.width });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height, width]);

  // ── Fetch initial candles & subscribe to live updates ────────────────────
  useEffect(() => {
    if (!seriesRef.current) return;

    let cancelled = false;

    // 1️⃣  REST: load historical bars
    fetch(`/api/charts?pair=${encodeURIComponent(pair)}&interval=${interval}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Chart API returned ${res.status}`);
        return res.json();
      })
      .then((data: RawCandle[] | { candles?: RawCandle[] }) => {
        if (cancelled || !seriesRef.current) return;

        // Accept both bare arrays and { candles: [] } envelopes
        const raw = Array.isArray(data) ? data : (data.candles ?? []);
        const bars = raw.map(normalise).sort((a, b) =>
          (a.time as number) - (b.time as number)
        );
        seriesRef.current.setData(bars);
        chartRef.current?.timeScale().fitContent();
      })
      .catch((err) => {
        if (!cancelled) console.warn("[TokenChart] fetch error:", err);
      });

    // 2️⃣  Socket.IO: subscribe and stream live updates
    const socket = getSocket();

    const subscribePayload = { type: "candles", pair, interval };
    socket.emit("subscribe", subscribePayload);

    const onUpdate = (msg: { candle: RawCandle; pair?: string }) => {
      if (!seriesRef.current) return;
      // Guard: only handle updates for this pair
      if (msg.pair && msg.pair !== pair) return;
      seriesRef.current.update(normalise(msg.candle));
    };

    const onClosed = (msg: { candle: RawCandle; pair?: string }) => {
      if (!seriesRef.current) return;
      if (msg.pair && msg.pair !== pair) return;
      seriesRef.current.update(normalise(msg.candle));
    };

    socket.on("candle:update", onUpdate);
    socket.on("candle:closed", onClosed);

    return () => {
      cancelled = true;
      socket.off("candle:update", onUpdate);
      socket.off("candle:closed", onClosed);
      socket.emit("unsubscribe", subscribePayload);
    };
  }, [pair, interval]);

  return (
    <div
      ref={containerRef}
      className="w-full rounded-lg overflow-hidden"
      style={{ height }}
    />
  );
}
