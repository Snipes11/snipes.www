"use client";

import React from 'react';
import Link from 'next/link';
import { Ticker } from '@/app/interface/TickerInterface';
import { CategoryBadge } from './CategoryBadge';
import { NewTokenBadge } from './NewTokenBadge';
import { TrendingIndicator } from './TrendingIndicator';
import { PriceMovement } from './PriceMovement';
import { 
  formatNumber, 
  formatTokenPrice, 
  calculateDisplayTrendingScore 
} from '@/app/utils/tokenHelpers';
import { getTickerImage } from '@/app/utils/getTickerImage';

interface EnhancedTokenCardProps {
  token: Ticker;
  onBoostClick?: (token: Ticker) => void;
  className?: string;
}

export const EnhancedTokenCard: React.FC<EnhancedTokenCardProps> = ({ 
  token, 
  onBoostClick,
  className = ''
}) => {
  const trendingScore = calculateDisplayTrendingScore(token);
  const logoUrl = token.info?.imageUrl || getTickerImage(token.symbol);
  
  // Safely parse token data
  const priceUsd = parseFloat(token.price_usd || '0');
  const priceChange = token.price_change?.h24 || 0;
  const volume = token.volume?.h24 || 0;
  const marketCap = parseFloat(token.market_cap || '0');
  const tokenName = token.base_token?.name || token.symbol;

  const handleBoost = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onBoostClick) {
      onBoostClick(token);
    }
  };

  return (
    <Link href={`/ticker/pair/${token.pair_address}`} className="token-card-link">
      <div className={`token-card ${className}`}>
        <div className="token-header">
          <div className="token-info">
            <img 
              src={logoUrl}
              alt={tokenName}
              className="token-logo"
              onError={(e) => { 
                e.currentTarget.src = '/default-token.png'; 
              }}
            />
            <div className="token-details">
              <h3 className="token-name">{tokenName}</h3>
              <span className="token-symbol">{token.symbol}</span>
            </div>
          </div>
          
          <div className="token-badges">
            {token.category && <CategoryBadge category={token.category} />}
            <NewTokenBadge createdAt={token.created_at} />
            <TrendingIndicator 
              score={trendingScore} 
              isVisible={token.category === 'Trending' || trendingScore > 5}
            />
          </div>
        </div>
        
        <div className="token-stats">
          <div className="stat-row">
            <span className="stat-label">Price</span>
            <span className="stat-value">
              ${formatTokenPrice(priceUsd)}
            </span>
          </div>
          
          <div className="stat-row">
            <span className="stat-label">24h Change</span>
            <PriceMovement change={priceChange} />
          </div>
          
          <div className="stat-row">
            <span className="stat-label">Volume</span>
            <span className="stat-value">
              ${formatNumber(volume)}
            </span>
          </div>
          
          <div className="stat-row">
            <span className="stat-label">Market Cap</span>
            <span className="stat-value">
              ${formatNumber(marketCap)}
            </span>
          </div>
        </div>
        
        <div className="token-actions">
          <button 
            className="btn-primary"
            onClick={handleBoost}
          >
            <span>💰</span> Boost Token
          </button>
          <Link 
            href={`/ticker/pair/${token.pair_address}`}
            className="btn-secondary"
          >
            <span>📊</span> View Chart
          </Link>
        </div>
      </div>
    </Link>
  );
};

export default EnhancedTokenCard;
