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

  return (
    <div className="flex-1 mx-6 flex items-center bg-background rounded-lg px-3 py-2 space-x-2 relative">
      <div className="relative flex items-center w-full">
        <CiSearch className="absolute left-3 text-gray-400 text-xl" />
        <Input
          type="text"
          placeholder="Search pair by symbol, name, contract or ticker..."
          className="!border !border-gray-600 bg-foreground text-white pl-10 placeholder:opacity-100 focus:border-tickerGreen focus:ring-tickerGreen focus:ring-2"
          labelProps={{
            className: "hidden",
          }}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsEnterPressed(false); // Reset sur une nouvelle frappe
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="absolute top-full left-0 w-full bg-background border border-gray-700 rounded-xl mt-2 z-10 shadow-xl overflow-hidden">
          {suggestions.map((ticker) => (
            <div
              key={ticker.id}
              className="px-4 py-3 cursor-pointer transition-transform duration-200 hover:scale-[1.02] hover:bg-gray-800 text-white flex flex-col border-b border-gray-700 last:border-none"
              onClick={() => handleSelectSuggestion(ticker)}
            >
              <div className="flex items-center gap-3">
                <img
                  src={getTickerImage(ticker)}
                  alt={ticker.base_token.name}
                  className="w-10 h-10 rounded-full object-cover"
                  onError={(e) => {
                    if (ticker?.token_address && !e.currentTarget.src.includes('dexscreener')) {
                      const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                      e.currentTarget.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${ticker.token_address}.png`;
                    } else {
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker.base_token.symbol || 'T'}&background=random&color=fff&size=128`;
                    }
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
                <span className="text-xs text-blue-400 text-right font-medium">
                  📊 Vol 24h: ${ticker.volume.h24.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loader */}
      {loading && search.length > 1 && (
        <div className="absolute top-full left-0 w-full bg-background border border-gray-600 rounded-lg mt-1 z-10 p-4 text-gray-400 text-center">
          Loading... Press Enter for more results
        </div>
      )}
    </div>
  );
}
