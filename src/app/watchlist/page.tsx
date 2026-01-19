"use client";
import Header from "../components/Header";
import HotTickers from "../components/HotTickersBanner";
import Ads from "../components/Ads";
import Footer from "../components/Footer";
import SignIn from "../components/SignIn";
import { useAppKitAccount } from "@reown/appkit/react";
import { useFavTickers } from "../utils/useFavTickers";
import { Ticker } from "../interface/TickerInterface";
import { Card, IconButton, Typography, Avatar } from "@material-tailwind/react";
import { FaRegTrashAlt } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { getTickerImage } from "../utils/getTickerImage";

export default function MyWatchList() {
  const { isConnected } = useAppKitAccount();
  const { favTickers, toggleFav, isFavorite } = useFavTickers();
  const router = useRouter();

  return (
    <div className="bg-background text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Hot Tickers */}
      <HotTickers />

      {/* Ads Top */}
      <Ads placement="top" />

      {/* Main content */}
      <main className="flex flex-col items-center px-4 py-6">
        {/* Title & Btn */}
        <Card className="h-full w-full bg-gray-900 rounded-lg shadow-lg pb-4 mb-4">
          <Typography variant="h6" className="text-white font-semibold">
            My Watchlist
          </Typography>

          {isConnected ? (
            <div className="flex flex-col mt-4">
              {favTickers.map((ticker: Ticker, index: number) => {
                const isFavoriteTicker = isFavorite(ticker);
                return (
                  <div
                    key={ticker.id}
                    className="flex items-center justify-between w-full mb-3 p-3 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
                    onClick={() => {
                      router.push(
                        `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
                      );
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={getTickerImage(ticker)}
                        alt={ticker?.base_token?.symbol || ticker?.dex_id}
                        size="sm"
                        className="w-10 h-10 flex-shrink-0 object-cover"
                        onError={(e: any) => {
                          // Try DexScreener CDN first
                          if (ticker?.token_address && !e.target.src.includes('dexscreener')) {
                            const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                            e.target.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${ticker.token_address}.png`;
                          } else {
                            // Final fallback to generated avatar
                            e.target.src = `https://ui-avatars.com/api/?name=${ticker?.base_token?.symbol || 'T'}&background=random&color=fff&size=128`;
                          }
                        }}
                        placeholder=""
                        onPointerEnterCapture={() => {}}
                        onPointerLeaveCapture={() => {}}
                        onResize={() => {}}
                        onResizeCapture={() => {}}
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold">
                            {ticker?.base_token?.symbol || ticker?.symbol || "UNKNOWN"}
                          </span>
                          <span className="text-gray-400 text-sm">
                            /{ticker?.quote_token?.symbol || "USD"}
                          </span>
                        </div>
                        <span className="text-gray-400 text-sm">
                          {ticker?.base_token?.name || ticker?.base_token?.symbol || "Unknown Token"}
                        </span>
                        {ticker.price_usd !== undefined && ticker.price_usd !== null && (
                          <span className="text-green-400 text-sm font-mono">
                            ${Number(ticker.price_usd).toFixed(4)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {isFavoriteTicker ? (
                        <IconButton
                          className="rounded-full ml-3"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent row click when clicking remove button
                            toggleFav(ticker);
                          }}
                          color="red"
                          ripple={false}
                          placeholder=""
                          onPointerEnterCapture={() => {}}
                          onPointerLeaveCapture={() => {}}
                        >
                          <FaRegTrashAlt />
                        </IconButton>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <SignIn />
          )}
        </Card>
        {/* Tickers Sections */}
      </main>

      {/* Ads Bottom */}
      <Ads placement="bottom" />

      {/* Footer */}
      <Footer />
    </div>
  );
}
