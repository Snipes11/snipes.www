"use client";
import { Avatar, Input } from "@material-tailwind/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { Ticker } from "@/app/interface/TickerInterface";
import useTickerSearch from "@/app/utils/useTickerSearch";
import { getTickerImage } from "@/app/utils/getTickerImage";

export default function Searchbar() {
  const [search, setSearch] = useState<string>("");
  const [isEnterPressed, setIsEnterPressed] = useState(false);
  const router = useRouter();

  const { suggestions, loading } = useTickerSearch(search, isEnterPressed);

  const handleSelectSuggestion = (ticker: Ticker) => {
    setSearch(ticker.base_token.symbol);
    router.push(`/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setIsEnterPressed(true);
    }
  };

  const handlePasteAddress = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setSearch(text);
      setIsEnterPressed(false);
    } catch (err) {
      console.log('Failed to read clipboard contents: ', err);
    }
  };

  return (
    <div className="flex-1 mx-4 flex items-center rounded-xl px-3 py-2 space-x-3 relative bg-gray-900/80 border border-gray-700/50 shadow-lg">
      {/* Paste Address Button */}
      <button 
        onClick={handlePasteAddress}
        className="flex items-center space-x-2 text-gray-400 hover:text-gray-200 transition-colors cursor-pointer flex-shrink-0"
        title="Paste Address"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <span className="text-sm font-medium">Paste Address</span>
      </button>

      {/* Separator */}
      <div className="w-px h-5 bg-gray-600/50"></div>

      {/* Search Input */}
      <div className="relative flex items-center flex-grow">
        <svg className="absolute left-3 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <Input
          type="text"
          placeholder="Enter token address..."
          className="!border-0 !bg-transparent text-white pl-10 pr-4 placeholder:text-gray-400 placeholder:opacity-100 focus:border-0 focus:ring-0 focus:outline-none !py-1.5 !text-sm w-full"
          labelProps={{
            className: "hidden",
          }}
          containerProps={{
            className: "min-w-0 flex-grow"
          }}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsEnterPressed(false);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="absolute top-full left-0 w-full backdrop-blur-lg bg-gray-900/90 border border-white/20 rounded-xl mt-2 z-10 shadow-2xl overflow-hidden">
          {suggestions.map((ticker) => (
            <div
              key={ticker.id}
              className="px-4 py-3 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:bg-white/10 text-white flex flex-col border-b border-white/10 last:border-none"
              onClick={() => handleSelectSuggestion(ticker)}
            >
              <div className="flex items-center gap-3">
                <img
                  src={getTickerImage(ticker)}
                  alt={ticker.base_token.name}
                  className="w-10 h-10 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker?.base_token?.symbol || 'T'}&background=random&color=fff&size=128`;
                  }}
                />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-white">
                    {ticker.base_token.name} ({ticker.base_token.symbol})
                  </span>
                  <span className="text-xs text-gray-400">
                    {ticker.base_token.address.slice(0, 6)}...
                    {ticker.base_token.address.slice(-4)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-1">
                <span className="text-xs text-green-400 font-medium">
                  💰 ${parseFloat(ticker.price_usd).toFixed(4)}
                </span>
                <span className="text-xs text-tickerGreen text-right font-medium">
                  📊 Vol 24h: ${ticker.volume.h24.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loader */}
      {loading && search.length > 1 && (
        <div className="absolute top-full left-0 w-full backdrop-blur-lg bg-gray-900/90 border border-white/20 rounded-lg mt-1 z-10 p-4 text-gray-300 text-center shadow-2xl">
          Loading... Press Enter for more results
        </div>
      )}
    </div>
  );
}
