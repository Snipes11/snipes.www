"use client";
import React from 'react';
import { Chip, Avatar, Button } from '@material-tailwind/react';
import { FaTwitter, FaTelegram, FaGlobe, FaExternalLinkAlt, FaInfoCircle, FaRocket } from 'react-icons/fa';
import { BiTrendingUp, BiTrendingDown } from 'react-icons/bi';
import { NewTokenCardProps } from '../interface/NewTokenDiscovery.interface';
import { 
  getChainConfig, 
  getStatusConfig, 
  getRiskLevel, 
  RISK_LEVELS, 
  formatTimeAgo, 
  formatNumber, 
  formatPrice, 
  truncateAddress 
} from '../config/newTokenDiscovery';

export default function NewTokenCard({ 
  token, 
  onBoost, 
  onViewDetails, 
  showRiskIndicator = true, 
  compact = false 
}: NewTokenCardProps) {
  const chainConfig = getChainConfig(token.chain as any);
  const statusConfig = getStatusConfig(token.status as any);
  const riskLevel = getRiskLevel(token.metadata.riskScore);
  const riskConfig = RISK_LEVELS[riskLevel];

  const handleBoostClick = () => {
    if (onBoost) {
      onBoost(token.address);
    }
  };

  const handleDetailsClick = () => {
    if (onViewDetails) {
      onViewDetails(token.id);
    }
  };

  const openExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getPriceChangeIcon = (change?: number) => {
    if (!change) return null;
    return change >= 0 ? 
      <BiTrendingUp className="text-green-400" /> : 
      <BiTrendingDown className="text-red-400" />;
  };

  const getPriceChangeColor = (change?: number) => {
    if (!change) return 'text-gray-400';
    return change >= 0 ? 'text-green-400' : 'text-red-400';
  };

  if (compact) {
    return (
      <div 
        className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
        onClick={handleDetailsClick}
      >
        <div className="relative">
          <img 
            src={token.metadata.logoUrl}
            alt={token.symbol}
            className="w-8 h-8 rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${token.symbol}&background=random&color=fff&size=32`;
            }}
          />
          <img
            src={chainConfig.icon}
            alt={chainConfig.name}
            className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full border border-gray-600"
          />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-white text-sm truncate">{token.name}</span>
            <span className="text-xs text-gray-400">({token.symbol})</span>
            <Chip
              size="sm"
              value={token.status}
              style={{ backgroundColor: statusConfig.color }}
              className="text-xs text-white px-2 py-1"
            />
          </div>
          <div className="text-xs text-gray-400">
            {formatTimeAgo(token.discoveredAt)}
            {token.metadata.hasLiquidity && (
              <span className="ml-2 text-green-400">
                💧 {formatNumber(token.metadata.liquidityAmount)}
              </span>
            )}
          </div>
        </div>

        {token.activity?.trendingScore && (
          <div className="flex items-center space-x-1 text-orange-400">
            <span className="text-xs">{Math.round(token.activity.trendingScore)}</span>
            <span className="text-xs">🔥</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4 hover:bg-gray-750 transition-all duration-200 hover:shadow-lg border border-gray-700">
      {/* Header with token info and chain */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img 
              src={token.metadata.logoUrl}
              alt={token.symbol}
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-600"
              onError={(e) => {
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${token.symbol}&background=random&color=fff&size=48`;
              }}
            />
            <img
              src={chainConfig.icon}
              alt={chainConfig.name}
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border border-gray-600"
            />
          </div>
          
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-white text-lg">{token.name}</h3>
              <span className="text-gray-400 text-sm">({token.symbol})</span>
            </div>
            <p className="text-xs text-gray-400 font-mono">
              {truncateAddress(token.address)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end space-y-1">
          <Chip
            value={token.status}
            style={{ backgroundColor: statusConfig.color }}
            className="text-xs text-white px-2 py-1"
          />
          {showRiskIndicator && (
            <Chip
              value={riskLevel}
              style={{ backgroundColor: riskConfig.color }}
              className="text-xs text-white px-2 py-1"
            />
          )}
        </div>
      </div>

      {/* Token description */}
      {token.metadata.description && (
        <p className="text-sm text-gray-300 mb-3 line-clamp-2">
          {token.metadata.description}
        </p>
      )}

      {/* Tags */}
      {token.metadata.tags && token.metadata.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {token.metadata.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-700 text-xs text-gray-300 rounded-full"
            >
              #{tag}
            </span>
          ))}
          {token.metadata.tags.length > 3 && (
            <span className="px-2 py-1 bg-gray-700 text-xs text-gray-300 rounded-full">
              +{token.metadata.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <span className="text-gray-400">Discovered:</span>
          <p className="text-white font-medium">{formatTimeAgo(token.discoveredAt)}</p>
        </div>
        
        {token.metadata.hasLiquidity ? (
          <div>
            <span className="text-gray-400">Liquidity:</span>
            <p className="text-green-400 font-medium">💧 ${formatNumber(token.metadata.liquidityAmount)}</p>
          </div>
        ) : (
          <div>
            <span className="text-gray-400">Liquidity:</span>
            <p className="text-red-400 font-medium">No liquidity</p>
          </div>
        )}

        {token.activity?.volume24h && (
          <div>
            <span className="text-gray-400">24h Volume:</span>
            <p className="text-white font-medium">${formatNumber(token.activity.volume24h)}</p>
          </div>
        )}

        {token.activity?.priceChange24h !== undefined && (
          <div>
            <span className="text-gray-400">24h Change:</span>
            <p className={`font-medium flex items-center space-x-1 ${getPriceChangeColor(token.activity.priceChange24h)}`}>
              {getPriceChangeIcon(token.activity.priceChange24h)}
              <span>{token.activity.priceChange24h.toFixed(2)}%</span>
            </p>
          </div>
        )}

        {token.activity?.trendingScore && (
          <div>
            <span className="text-gray-400">Trending:</span>
            <p className="text-orange-400 font-medium flex items-center space-x-1">
              <span>🔥</span>
              <span>{Math.round(token.activity.trendingScore)}</span>
            </p>
          </div>
        )}

        {token.activity?.holders && (
          <div>
            <span className="text-gray-400">Holders:</span>
            <p className="text-white font-medium">{formatNumber(token.activity.holders)}</p>
          </div>
        )}
      </div>

      {/* Social links */}
      {token.metadata.socialLinks && Object.values(token.metadata.socialLinks).some(link => link) && (
        <div className="flex items-center space-x-2 mb-4">
          <span className="text-sm text-gray-400">Social:</span>
          {token.metadata.socialLinks.twitter && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openExternalLink(token.metadata.socialLinks.twitter!);
              }}
              className="text-tickerGreen hover:text-tickerGreenHover transition-colors"
            >
              <FaTwitter size={16} />
            </button>
          )}
          {token.metadata.socialLinks.telegram && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openExternalLink(token.metadata.socialLinks.telegram!);
              }}
              className="text-tickerGreen hover:text-tickerGreenHover transition-colors"
            >
              <FaTelegram size={16} />
            </button>
          )}
          {token.metadata.socialLinks.website && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                openExternalLink(token.metadata.socialLinks.website!);
              }}
              className="text-tickerGreen hover:text-tickerGreenHover transition-colors"
            >
              <FaGlobe size={16} />
            </button>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center space-x-2">
        {token.metadata.hasLiquidity && onBoost && (
          <Button
            size="sm"
            onClick={handleBoostClick}
            className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors"
            placeholder=""
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
            onResize={undefined}
            onResizeCapture={undefined}
          >
            <FaRocket size={12} />
            <span>Boost</span>
          </Button>
        )}
        
        {onViewDetails && (
          <Button
            size="sm"
            variant="outlined"
            onClick={handleDetailsClick}
            className="flex items-center space-x-1 border-gray-600 text-gray-300 hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors"
            placeholder=""
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
            onResize={undefined}
            onResizeCapture={undefined}
          >
            <FaInfoCircle size={12} />
            <span>Details</span>
          </Button>
        )}

        <Button
          size="sm"
          variant="text"
          onClick={(e) => {
            e.stopPropagation();
            const explorerUrl = `${chainConfig.explorer || ''}/address/${token.address}`;
            openExternalLink(explorerUrl);
          }}
          className="flex items-center space-x-1 text-gray-400 hover:text-gray-300 px-2 py-2 rounded-lg transition-colors"
          placeholder=""
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          <FaExternalLinkAlt size={12} />
          <span>Explorer</span>
        </Button>
      </div>

      {/* Warning flags */}
      {token.flags && Object.values(token.flags).some(flag => flag) && (
        <div className="mt-3 pt-3 border-t border-gray-600">
          <div className="flex flex-wrap gap-1">
            {token.flags.hasRugPullRisk && (
              <span className="px-2 py-1 bg-red-900/30 text-red-400 text-xs rounded-full">
                ⚠️ Rug Pull Risk
              </span>
            )}
            {token.flags.hasLowLiquidity && (
              <span className="px-2 py-1 bg-yellow-900/30 text-yellow-400 text-xs rounded-full">
                ⚠️ Low Liquidity
              </span>
            )}
            {token.flags.unverifiedContract && (
              <span className="px-2 py-1 bg-orange-900/30 text-orange-400 text-xs rounded-full">
                ⚠️ Unverified
              </span>
            )}
            {token.flags.suspiciousActivity && (
              <span className="px-2 py-1 bg-red-900/30 text-red-400 text-xs rounded-full">
                ⚠️ Suspicious Activity
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}