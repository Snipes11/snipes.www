"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import useTickerSearch from "@/app/utils/useTickerSearch";
import useTrendingTickers from "@/app/utils/useTrendingTickers";
import { getTickerImage } from "@/app/utils/getTickerImage";
import { Ticker } from "@/app/interface/TickerInterface";

const RECENT_KEY = "tb_recent_search";
const MAX_RECENT = 6;

function getRecent(): Ticker[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveRecent(ticker: Ticker) {
  const prev = getRecent().filter((t) => t.pair_address !== ticker.pair_address);
  localStorage.setItem(RECENT_KEY, JSON.stringify([ticker, ...prev].slice(0, MAX_RECENT)));
}
function removeRecent(pair_address: string) {
  const prev = getRecent().filter((t) => t.pair_address !== pair_address);
  localStorage.setItem(RECENT_KEY, JSON.stringify(prev));
}

function formatPct(val: number) {
  const sign = val >= 0 ? "+" : "";
  return `${sign}${val.toFixed(1)}%`;
}

const HIGHLIGHT_TABS = [
  { id: "trending", label: "Trending" },
  { id: "gainers", label: "Top Gainers" },
  { id: "boosted", label: "Boosted" },
  { id: "new", label: "Recently Added" },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MobileSearch({ open, onClose }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [enterPressed, setEnterPressed] = useState(false);
  const [recentList, setRecentList] = useState<Ticker[]>([]);
  const [activeTab, setActiveTab] = useState("trending");

  const { suggestions, loading } = useTickerSearch(query, enterPressed);
  const { tickers: trendingTickers } = useTrendingTickers();

  // Load recents from localStorage on open
  useEffect(() => {
    if (open) {
      setRecentList(getRecent());
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setEnterPressed(false);
    }
  }, [open]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const handleSelect = (ticker: Ticker) => {
    saveRecent(ticker);
    onClose();
    if (ticker.pair_address && ticker.chain_id) {
      router.push(`/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`);
    } else if (ticker.id != null) {
      router.push(`/ticker/listing/${ticker.id}`);
    }
  };

  const handleRemoveRecent = (e: React.MouseEvent, pair_address: string) => {
    e.stopPropagation();
    removeRecent(pair_address);
    setRecentList(getRecent());
  };

  const handleClearAll = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecentList([]);
  };

  // Get highlight tokens based on active tab
  const highlightTokens = (() => {
    const pool = [...(trendingTickers || [])];
    if (activeTab === "trending") return pool.slice(0, 8);
    if (activeTab === "gainers") {
      return pool
        .filter((t) => (t.price_change?.h24 || 0) > 0)
        .sort((a, b) => (b.price_change?.h24 || 0) - (a.price_change?.h24 || 0))
        .slice(0, 8);
    }
    if (activeTab === "boosted") {
      return pool.filter((t) => (t as any).is_boosted).slice(0, 8);
    }
    if (activeTab === "new") {
      return pool
        .sort((a, b) => {
          const da = new Date((a as any).pair_created_at || a.created_at || 0).getTime();
          const db = new Date((b as any).pair_created_at || b.created_at || 0).getTime();
          return db - da;
        })
        .slice(0, 8);
    }
    return pool.slice(0, 8);
  })();

  if (!open) return null;

  const hasQuery = query.trim().length > 0;

  return (
    <div className="fixed inset-0 z-[100] bg-[#0e0e14] flex flex-col">
      {/* Search Input Bar */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-white/5">
        <div className="flex-1 flex items-center gap-2 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3">
          <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search coins, tokens..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setEnterPressed(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") setEnterPressed(true); }}
            className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm outline-none"
          />
          {query.length > 0 && (
            <button onClick={() => setQuery("")} className="text-gray-500 hover:text-white">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-sm font-medium whitespace-nowrap"
        >
          Cancel
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* ─── Search Results ─── */}
        {hasQuery && (
          <div>
            {loading && (
              <div className="flex items-center justify-center py-10 text-gray-500 text-sm">
                <svg className="w-5 h-5 animate-spin mr-2" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Searching...
              </div>
            )}
            {!loading && suggestions.length === 0 && (
              <div className="text-center text-gray-500 text-sm py-12">No results for "{query}"</div>
            )}
            {suggestions.map((ticker: Ticker, i: number) => (
              <SearchRow key={ticker.pair_address || i} ticker={ticker} onClick={handleSelect} />
            ))}
          </div>
        )}

        {/* ─── No query: Recently Searched + Coin Highlights ─── */}
        {!hasQuery && (
          <>
            {/* Recently Searched */}
            {recentList.length > 0 && (
              <div className="px-4 pt-5 pb-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-semibold text-base">Recently Searched</span>
                  <button
                    onClick={handleClearAll}
                    className="flex items-center gap-1 text-gray-400 hover:text-white text-xs"
                  >
                    clear
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentList.map((t) => (
                    <button
                      key={t.pair_address}
                      onClick={() => handleSelect(t)}
                      className="flex items-center gap-2 bg-[#1a1a24] hover:bg-[#252535] border border-white/10 rounded-full pl-1.5 pr-2 py-1.5 transition-colors"
                    >
                      <img
                        src={getTickerImage(t)}
                        alt={t.base_token?.symbol || ""}
                        className="w-5 h-5 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${t.base_token?.symbol || "T"}&background=random&color=fff&size=64`;
                        }}
                      />
                      <span className="text-white text-xs font-semibold">
                        {t.base_token?.symbol || t.symbol}
                      </span>
                      <span
                        role="button"
                        onClick={(e) => handleRemoveRecent(e, t.pair_address)}
                        className="text-gray-500 hover:text-white ml-0.5"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Coin Highlights */}
            <div className="px-4 pt-4">
              <p className="text-white font-semibold text-base mb-3">Coin Highlights</p>
              {/* Tabs */}
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4">
                {HIGHLIGHT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      activeTab === tab.id
                        ? "bg-[#5EC222] text-white"
                        : "bg-[#1a1a24] text-gray-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Token rows */}
            <div className="mt-2 bg-[#111118] rounded-2xl mx-4 mb-6 overflow-hidden border border-white/5">
              {highlightTokens.length === 0 && (
                <div className="text-center text-gray-600 py-10 text-sm">Loading...</div>
              )}
              {highlightTokens.map((ticker, i) => {
                const change = ticker.price_change?.h24 || 0;
                const isPos = change >= 0;
                const symbol = ticker.base_token?.symbol || ticker.symbol || "?";
                const name = ticker.base_token?.name || ticker.symbol || "";
                return (
                  <button
                    key={ticker.pair_address || i}
                    onClick={() => handleSelect(ticker)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 active:bg-white/10 transition-colors border-b border-white/5 last:border-0"
                  >
                    <img
                      src={getTickerImage(ticker)}
                      alt={symbol}
                      className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${symbol}&background=random&color=fff&size=64`;
                      }}
                    />
                    <div className="flex-1 text-left min-w-0">
                      <div className="text-white font-bold text-sm leading-tight">{symbol}</div>
                      <div className="text-gray-500 text-xs truncate">{name}</div>
                    </div>
                    <div className={`text-sm font-bold ${isPos ? "text-[#5EC222]" : "text-red-400"}`}>
                      {isPos ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SearchRow({ ticker, onClick }: { ticker: Ticker; onClick: (t: Ticker) => void }) {
  const change = ticker.price_change?.h24 || 0;
  const isPos = change >= 0;
  const symbol = ticker.base_token?.symbol || ticker.symbol || "?";
  const name = ticker.base_token?.name || ticker.symbol || "";
  const price = parseFloat(ticker.price_usd || "0");
  const priceStr = price === 0 ? "—" : price < 0.0001 ? `$${price.toExponential(2)}` : price < 1 ? `$${price.toFixed(4)}` : `$${price.toFixed(2)}`;

  return (
    <button
      onClick={() => onClick(ticker)}
      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 active:bg-white/10 transition-colors border-b border-white/5 last:border-0"
    >
      <img
        src={getTickerImage(ticker)}
        alt={symbol}
        className="w-9 h-9 rounded-full object-cover flex-shrink-0"
        onError={(e) => {
          e.currentTarget.src = `https://ui-avatars.com/api/?name=${symbol}&background=random&color=fff&size=64`;
        }}
      />
      <div className="flex-1 text-left min-w-0">
        <div className="text-white font-bold text-sm leading-tight">{symbol}</div>
        <div className="text-gray-500 text-xs truncate">{name}</div>
      </div>
      <div className="text-right">
        <div className="text-white text-sm font-semibold">{priceStr}</div>
        <div className={`text-xs font-bold ${isPos ? "text-[#5EC222]" : "text-red-400"}`}>
          {isPos ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
        </div>
      </div>
    </button>
  );
}
