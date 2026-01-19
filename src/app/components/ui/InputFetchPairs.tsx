import { Ticker } from "@/app/interface/TickerInterface";
import useTickerSearch from "@/app/utils/useTickerSearch";
import { Input, Avatar } from "@material-tailwind/react";
import { useState } from "react";
import { getTickerImage } from "@/app/utils/getTickerImage";

export default function InputFetchPairs({ formik }) {
  const { values, setFieldValue } = formik; // Récupération des valeurs et du setter de Formik
  const { suggestions, loading } = useTickerSearch(values.coin_name, false);
  const [closeSuggestions, setCloseSuggestions] = useState(false);
  const [coinName, setCoinName] = useState<string>("");

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFieldValue("coin_name", e.target.value);
    setCoinName(e.target.value);
    setCloseSuggestions(false);
  };

  const handleSelectSuggestion = (ticker: Ticker) => {
    setFieldValue("chain_id", ticker.chain_id);
    setFieldValue("pair_address", ticker.pair_address);
    setFieldValue("coin_name", ticker.base_token.name);
    setCloseSuggestions(true);
  };

  return (
    <div className="relative">
      <div className="relative flex items-center w-full">
        <Input
          type="text"
          label="Coin Name"
          color="white"
          name="coin_name"
          value={formik.values.coin_name || ""}
          onChange={handleSearch}
          crossOrigin=""
          onPointerEnterCapture={() => {}}
          onPointerLeaveCapture={() => {}}
          onResize={() => {}}
          onResizeCapture={() => {}}
        />
      </div>
      {formik.touched.coin_name && formik.errors.coin_name && (
        <p className="text-red-500 text-sm mt-1">{formik.errors.coin_name}</p>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && !closeSuggestions && (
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
                  {ticker.base_token.address && (
                    <span className="text-xs text-gray-400">
                      {ticker.base_token.address.slice(0, 6)}...
                      {ticker.base_token.address.slice(-4)}
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-1">
                {ticker.price_usd && (
                  <span className="text-xs text-green-400 font-medium">
                    💰 ${parseFloat(ticker.price_usd).toFixed(4)}
                  </span>
                )}
                {ticker.volume?.h24 && (
                  <span className="text-xs text-blue-400 text-right font-medium">
                    📊 Vol 24h: ${ticker.volume.h24.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Loader */}
      {loading && formik.values.coin_name?.length > 1 && (
        <div className="absolute top-full left-0 w-full bg-background border border-gray-600 rounded-lg mt-1 z-10 p-4 text-gray-400 text-center">
          Loading...
        </div>
      )}
    </div>
  );
}
