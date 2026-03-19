"use client";

import React, { useState, useEffect } from "react";
import { FaSync, FaChartBar, FaCopy } from "react-icons/fa";
import { useMultiNetworkAPI, NetworkToken } from "../utils/useMultiNetworkAPI";

interface MultiNetworkTokenDisplayProps {
  onTokenSelect?: (token: NetworkToken) => void;
  showChart?: boolean;
}

export default function MultiNetworkTokenDisplay({
  onTokenSelect,
  showChart = true,
}: MultiNetworkTokenDisplayProps) {
  const { fetchMultiNetworkTokens, getChartData, getSupportedNetworks, loading, error } =
    useMultiNetworkAPI();

  const [tokens, setTokens] = useState<NetworkToken[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState("all");
  const [minMarketCap, setMinMarketCap] = useState("");
  const [minVolume, setMinVolume] = useState("");
  const [supportedNetworks, setSupportedNetworks] = useState<any[]>([]);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const response = await getSupportedNetworks();
        if (response.success) setSupportedNetworks(response.data?.networks || []);
      } catch {}
    })();
  }, []);

  const handleFetchTokens = async () => {
    const filters: any = {};
    if (minMarketCap) filters.minMarketCap = parseFloat(minMarketCap);
    if (minVolume) filters.minVolume24h = parseFloat(minVolume);
    const networks = selectedNetwork === "all" ? ["ethereum", "bsc", "solana", "base"] : [selectedNetwork];
    const response = await fetchMultiNetworkTokens({ networks, filters });
    if (response.success) {
      setTokens(response.data || []);
      setLastFetch(new Date());
    }
  };

  const handleShowChart = async (tokenAddress: string, network: string) => {
    const chartResponse = await getChartData(tokenAddress, {
      chain: network,
      source: "coingecko",
      interval: "1h",
      limit: 168,
    });
    if (chartResponse.success) console.log("Chart data:", chartResponse.data?.length, "points");
  };

  const getNetworkIcon = (network: string) =>
    ({ ethereum: "", bsc: "", solana: "", base: "" }[network] || "");

  const getNetworkBadgeColor = (network: string) =>
    ({
      ethereum: "bg-blue-600/20 text-blue-400",
      bsc: "bg-yellow-600/20 text-yellow-400",
      solana: "bg-purple-600/20 text-purple-400",
      base: "bg-blue-500/20 text-blue-300",
    }[network] || "bg-gray-600/20 text-gray-400");

  const formatPrice = (price: number) => {
    if (price < 0.000001) return "< 0.000001";
    if (price < 0.01) return price.toFixed(6);
    if (price < 1) return price.toFixed(4);
    return price.toFixed(2);
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(0);
  };

  const filteredTokens =
    selectedNetwork === "all" ? tokens : tokens.filter((t) => t.network === selectedNetwork);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-gray-900 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <select
            value={selectedNetwork}
            onChange={(e) => setSelectedNetwork(e.target.value)}
            className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="all">All Networks</option>
            {supportedNetworks.map((n) => (
              <option key={n.id} value={n.id}>
                {getNetworkIcon(n.id)} {n.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Min Market Cap ($)"
            value={minMarketCap}
            onChange={(e) => setMinMarketCap(e.target.value)}
            className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 placeholder-gray-500"
          />

          <input
            type="number"
            placeholder="Min 24h Volume ($)"
            value={minVolume}
            onChange={(e) => setMinVolume(e.target.value)}
            className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 placeholder-gray-500"
          />

          <button
            onClick={handleFetchTokens}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm transition-colors"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Fetch
          </button>

          <div className="text-sm text-gray-400">
            {lastFetch && <div>Updated: {lastFetch.toLocaleTimeString()}</div>}
            {tokens.length > 0 && <div>{filteredTokens.length} tokens</div>}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-600 rounded-xl p-4 text-red-400">
          Error: {error}
        </div>
      )}

      {filteredTokens.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTokens.map((token, index) => (
            <div
              key={`${token.address}-${index}`}
              className="bg-gray-800 rounded-xl p-4 hover:bg-gray-750 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mb-2 ${getNetworkBadgeColor(token.network)}`}
                  >
                    {getNetworkIcon(token.network)} {token.network.toUpperCase()}
                  </span>
                  <div className="text-white font-semibold">{token.symbol || "Unknown"}</div>
                  <div className="text-gray-400 text-sm">{token.name || "Unknown Token"}</div>
                </div>
                {token.logoUrl && (
                  <img
                    src={token.logoUrl}
                    alt={token.symbol}
                    className="w-10 h-10 rounded-full"
                    onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                  />
                )}
              </div>

              <div className="space-y-2 mb-4">
                {token.price && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Price:</span>
                    <span className="text-white font-semibold">${formatPrice(token.price)}</span>
                  </div>
                )}
                {token.priceChange24h !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">24h Change:</span>
                    <span className={`font-semibold ${token.priceChange24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {token.priceChange24h >= 0 ? "+" : ""}
                      {token.priceChange24h.toFixed(2)}%
                    </span>
                  </div>
                )}
                {token.marketCap && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Market Cap:</span>
                    <span className="text-white">${formatNumber(token.marketCap)}</span>
                  </div>
                )}
                {token.volume24h && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">24h Volume:</span>
                    <span className="text-white">${formatNumber(token.volume24h)}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                {showChart && (
                  <button
                    onClick={() => handleShowChart(token.address, token.network)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 border border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg text-sm transition-colors"
                  >
                    <FaChartBar className="w-3 h-3" />
                    Chart
                  </button>
                )}
                <button
                  onClick={() => navigator.clipboard.writeText(token.address)}
                  className="px-3 py-1.5 border border-gray-600 text-gray-400 hover:bg-gray-600 hover:text-white rounded-lg text-sm transition-colors"
                >
                  <FaCopy className="w-3 h-3" />
                </button>
              </div>

              {token.source && (
                <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500">
                  Source: {token.source} |{" "}
                  {token.fetchedAt ? new Date(token.fetchedAt).toLocaleTimeString() : "N/A"}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : !loading && tokens.length === 0 ? (
        <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-400">
          No tokens found. Click "Fetch" to load tokens from supported networks.
        </div>
      ) : null}

      {loading && (
        <div className="bg-gray-800 rounded-xl p-8 text-center">
          <FaSync className="animate-spin mx-auto mb-4 text-tickerGreen text-2xl" />
          <div className="text-gray-400">Fetching tokens from multiple networks...</div>
        </div>
      )}
    </div>
  );
}
