"use client";

import React, { useEffect, useState } from 'react';

interface PriceTickerProps {
  tokenAddress: string;
  tokenSymbol?: string;
  refreshInterval?: number; // milliseconds
  className?: string;
}

interface PriceData {
  price: number;
  priceChange24h: number;
  volume24h: number;
  timestamp: number;
}

export const PriceTicker: React.FC<PriceTickerProps> = ({
  tokenAddress,
  tokenSymbol,
  refreshInterval = 5000, // 5 seconds
  className = '',
}) => {
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const response = await fetch(`/api/charts/${tokenAddress}/price`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setPriceData({
            price: data.price,
            priceChange24h: data.priceChange24h,
            volume24h: data.volume24h,
            timestamp: data.timestamp,
          });
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching price:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch price');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch
    fetchPrice();

    // Set up interval
    const interval = setInterval(fetchPrice, refreshInterval);

    return () => clearInterval(interval);
  }, [tokenAddress, refreshInterval]);

  if (loading) {
    return (
      <div className={`price-ticker loading ${className}`}>
        <div className="ticker-skeleton">
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
        </div>
      </div>
    );
  }

  if (error || !priceData) {
    return (
      <div className={`price-ticker error ${className}`}>
        <span className="error-text">⚠️ Price unavailable</span>
      </div>
    );
  }

  const isPositive = priceData.priceChange24h >= 0;
  const priceChangeClass = isPositive ? 'positive' : 'negative';

  return (
    <div className={`price-ticker ${className}`}>
      <div className="ticker-main">
        <div className="ticker-symbol">
          {tokenSymbol || 'TOKEN'}
        </div>
        <div className="ticker-price">
          ${formatPrice(priceData.price)}
        </div>
        <div className={`ticker-change ${priceChangeClass}`}>
          <span className="change-arrow">
            {isPositive ? '↗' : '↘'}
          </span>
          <span className="change-value">
            {isPositive ? '+' : ''}{priceData.priceChange24h.toFixed(2)}%
          </span>
        </div>
      </div>
      <div className="ticker-info">
        <div className="info-item">
          <span className="info-label">24h Vol:</span>
          <span className="info-value">${formatVolume(priceData.volume24h)}</span>
        </div>
      </div>
    </div>
  );
};

// Helper functions
const formatPrice = (price: number): string => {
  if (price >= 1) return price.toFixed(2);
  if (price >= 0.01) return price.toFixed(4);
  return price.toFixed(6);
};

const formatVolume = (volume: number): string => {
  if (volume >= 1e9) return (volume / 1e9).toFixed(2) + 'B';
  if (volume >= 1e6) return (volume / 1e6).toFixed(2) + 'M';
  if (volume >= 1e3) return (volume / 1e3).toFixed(2) + 'K';
  return volume.toFixed(2);
};

export default PriceTicker;
