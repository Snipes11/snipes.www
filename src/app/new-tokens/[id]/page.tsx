"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Chip } from '@material-tailwind/react';
import { FaArrowLeft, FaExternalLinkAlt, FaRocket, FaTwitter, FaTelegram, FaGlobe } from 'react-icons/fa';
import { BiTrendingUp, BiTrendingDown } from 'react-icons/bi';
import axios from 'axios';
import { DetailedNewToken } from '../../interface/NewTokenDiscovery.interface';
import { 
  getChainConfig, 
  getStatusConfig, 
  getRiskLevel, 
  RISK_LEVELS,
  formatTimeAgo,
  formatNumber,
  formatPrice,
  truncateAddress,
  API_ENDPOINTS
} from '../../config/newTokenDiscovery';

export default function NewTokenDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const tokenId = params.id as string;
  
  const [token, setToken] = useState<DetailedNewToken | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tokenId) {
      fetchTokenDetails();
    }
  }, [tokenId]);

  const fetchTokenDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get<DetailedNewToken>(`${API_ENDPOINTS.TOKEN_DETAILS}/${tokenId}`);
      setToken(response.data);
    } catch (error: any) {
      console.error('Failed to fetch token details:', error);
      setError(error.response?.data?.error || 'Failed to load token details');
    } finally {
      setLoading(false);
    }
  };

  const handleBoost = () => {
    if (token) {
      window.location.href = `/boost?token=${token.address}&chain=${token.chain}`;
    }
  };

  const openExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading token details...</p>
        </div>
      </div>
    );
  }

  if (error || !token) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-white mb-2">Token Not Found</h1>
          <p className="text-gray-400 mb-4">{error || 'The requested token could not be found.'}</p>
          <button onClick={() => router.back()} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const chainConfig = getChainConfig(token.chain as any);
  const statusConfig = getStatusConfig(token.status as any);
  const riskLevel = getRiskLevel(token.metadata.riskScore);
  const riskConfig = RISK_LEVELS[riskLevel];

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.back()}
            className="bg-gray-700 text-white p-2 rounded-lg hover:bg-gray-600 flex items-center justify-center"
          >
            <FaArrowLeft />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">Token Details</h1>
            <p className="text-gray-400">Comprehensive analysis and information</p>
          </div>
        </div>

        {/* Token Overview */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img 
                  src={token.metadata.logoUrl}
                  alt={token.symbol}
                  className="w-20 h-20 rounded-full object-cover border-2 border-gray-600"
                  onError={(e) => {
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${token.symbol}&background=random&color=fff&size=80`;
                  }}
                />
                <img
                  src={chainConfig.icon}
                  alt={chainConfig.name}
                  className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full border-2 border-gray-600"
                />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-white">{token.name}</h2>
                <p className="text-gray-400 text-lg">({token.symbol})</p>
                <p className="text-sm text-gray-500 font-mono mt-1">
                  {truncateAddress(token.address, 8, 6)}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end space-y-2">
              <Chip
                value={token.status}
                style={{ backgroundColor: statusConfig.color }}
                className="text-white px-3 py-1"
              />
              <Chip
                value={`${riskLevel} risk`}
                style={{ backgroundColor: riskConfig.color }}
                className="text-white px-3 py-1"
              />
              <div className="text-sm text-gray-400">
                {formatTimeAgo(token.discoveredAt)}
              </div>
            </div>
          </div>

          {/* Description */}
          {token.metadata.longDescription && (
            <p className="text-gray-300 mb-6 leading-relaxed">
              {token.metadata.longDescription}
            </p>
          )}

          {/* Tags */}
          {token.metadata.tags && token.metadata.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {token.metadata.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            {token.metadata.hasLiquidity && (
              <button
                onClick={handleBoost}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
              >
                <FaRocket />
                <span>Boost This Token</span>
              </button>
            )}
            
            <button
              onClick={() => {
                const explorerUrl = `${chainConfig.explorer || ''}/address/${token.address}`;
                openExternalLink(explorerUrl);
              }}
              className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              <FaExternalLinkAlt />
              <span>View on Explorer</span>
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-sm text-gray-400 mb-1">Market Cap</div>
            <div className="text-xl font-bold text-white">
              ${formatNumber(token.marketData.marketCap)}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-sm text-gray-400 mb-1">24h Volume</div>
            <div className="text-xl font-bold text-white">
              ${formatNumber(token.marketData.volume['24h'])}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-sm text-gray-400 mb-1">Holders</div>
            <div className="text-xl font-bold text-white">
              {formatNumber(token.community.holders)}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-sm text-gray-400 mb-1">Trending Score</div>
            <div className="text-xl font-bold text-orange-400 flex items-center space-x-1">
              <span>🔥</span>
              <span>{Math.round(token.trending.score)}</span>
            </div>
          </div>
        </div>

        {/* Detailed Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Market Data */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Market Data</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Current Price</span>
                <span className="text-white font-semibold">
                  {formatPrice(token.marketData.currentPrice)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">24h Change</span>
                <span className={`font-semibold flex items-center space-x-1 ${
                  token.marketData.priceChange['24h'] >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {token.marketData.priceChange['24h'] >= 0 ? <BiTrendingUp /> : <BiTrendingDown />}
                  <span>{token.marketData.priceChange['24h'].toFixed(2)}%</span>
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">7d Change</span>
                <span className={`font-semibold ${
                  token.marketData.priceChange['7d'] >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {token.marketData.priceChange['7d'].toFixed(2)}%
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Total Liquidity</span>
                <span className="text-green-400 font-semibold">
                  ${formatNumber(token.marketData.liquidity.totalLocked)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Locked %</span>
                <span className="text-white font-semibold">
                  {token.marketData.liquidity.lockedPercentage}%
                </span>
              </div>
            </div>
          </div>

          {/* Community & Activity */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Community & Activity</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">Holders</span>
                <span className="text-white font-semibold">
                  {formatNumber(token.community.holders)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">24h Transactions</span>
                <span className="text-white font-semibold">
                  {formatNumber(token.community.uniqueTransactions24h)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Active Traders</span>
                <span className="text-white font-semibold">
                  {formatNumber(token.community.activeTraders24h)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Social Mentions</span>
                <span className="text-white font-semibold">
                  {formatNumber(token.trending.mentions24h)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Sentiment</span>
                <span className={`font-semibold ${
                  token.trending.socialSentiment >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {token.trending.socialSentiment >= 0 ? '🙂 Positive' : '🙁 Negative'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        {token.metadata.socialLinks && Object.values(token.metadata.socialLinks).some(link => link) && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Social Links</h3>
            <div className="flex items-center space-x-4">
              {token.metadata.socialLinks.twitter && (
                <button
                  onClick={() => openExternalLink(token.metadata.socialLinks.twitter!)}
                  className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <FaTwitter />
                  <span>Twitter</span>
                </button>
              )}
              {token.metadata.socialLinks.telegram && (
                <button
                  onClick={() => openExternalLink(token.metadata.socialLinks.telegram!)}
                  className="flex items-center space-x-2 bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <FaTelegram />
                  <span>Telegram</span>
                </button>
              )}
              {token.metadata.socialLinks.website && (
                <button
                  onClick={() => openExternalLink(token.metadata.socialLinks.website!)}
                  className="flex items-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <FaGlobe />
                  <span>Website</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Trading Pairs */}
        {token.tradingPairs && token.tradingPairs.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Trading Pairs</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-700">
                    <th className="text-left py-2">Pair</th>
                    <th className="text-right py-2">Price</th>
                    <th className="text-right py-2">24h Volume</th>
                    <th className="text-right py-2">24h Change</th>
                  </tr>
                </thead>
                <tbody>
                  {token.tradingPairs.map((pair, index) => (
                    <tr key={index} className="border-b border-gray-700">
                      <td className="py-3 text-white font-semibold">{pair.pair}</td>
                      <td className="py-3 text-right text-white">{formatPrice(pair.price)}</td>
                      <td className="py-3 text-right text-white">${formatNumber(pair.volume24h)}</td>
                      <td className={`py-3 text-right font-semibold ${
                        pair.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {pair.priceChange24h.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Risk Assessment */}
        {token.metadata.riskAssessment && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Risk Assessment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  {token.metadata.riskAssessment.overallScore}
                </div>
                <div className="text-sm text-gray-400">Overall Score</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-yellow-400 mb-1">
                  {token.metadata.riskAssessment.liquidityRisk}
                </div>
                <div className="text-sm text-gray-400">Liquidity Risk</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-red-400 mb-1">
                  {token.metadata.riskAssessment.rugPullRisk}
                </div>
                <div className="text-sm text-gray-400">Rug Pull Risk</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-orange-400 mb-1">
                  {token.metadata.riskAssessment.marketManipulationRisk}
                </div>
                <div className="text-sm text-gray-400">Market Risk</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-tickerGreen mb-1">
                  {token.metadata.riskAssessment.contractRisk}
                </div>
                <div className="text-sm text-gray-400">Contract Risk</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}