"use client";
import Header from "../components/Header";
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

  // Helper function to check if token is newly listed (within 7 days)
  const isNewlyListed = (ticker: Ticker) => {
    if (!ticker.id || ticker.pair_address) return false; // Has pair data, not a new listing
    
    const createdAt = ticker.created_at || ticker.createdAt || (ticker as any).launch_date || (ticker as any).launchDate;
    if (!createdAt) return false;
    
    const createdDate = new Date(createdAt);
    const now = new Date();
    const daysSinceCreation = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
    
    return daysSinceCreation <= 7; // Show "NEW" for tokens listed within 7 days
  };

  return (
    <div className="bg-primary text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Ads Top */}
      <Ads placement="top" />

      {/* Main content */}
      <main className="flex flex-col items-center px-2 sm:px-4 py-4 sm:py-6 max-w-6xl mx-auto w-full">
        {/* Title & Content Card */}
        <Card className="h-full w-full bg-secondary/30 border border-theme/20 rounded-xl p-3 sm:p-4 mb-4">
          <div className="mb-4 flex items-center justify-between">
            <Typography variant="h6" className="text-white font-semibold text-lg sm:text-xl">
              My Watchlist
            </Typography>
            {isConnected && favTickers.length > 0 && (
              <span className="text-gray-400 text-sm">{favTickers.length} token{favTickers.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {isConnected ? (
            favTickers.length > 0 ? (
              <div className="flex flex-col gap-2 sm:gap-3">
                {favTickers.map((ticker: Ticker, index: number) => {
                  const isFavoriteTicker = isFavorite(ticker);
                  return (
                    <div
                      key={ticker.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full p-3 sm:p-4 bg-gray-800/50 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer relative gap-2 sm:gap-0"
                      style={{ 
                        userSelect: 'none',
                        pointerEvents: 'auto',
                        zIndex: 1
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        
                        // Handle routing for both regular tickers and newly listed tokens
                        if (ticker.pair_address && ticker.chain_id) {
                          router.push(
                            `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
                          );
                        } else if (ticker.id || ticker.id === 0) {
                          router.push(`/ticker/listing/${ticker.id}`);
                        } else {
                          const fallbackId = ticker.id || (ticker as any).ticker_id || (ticker as any).listing_id;
                          if (fallbackId || fallbackId === 0) {
                            router.push(`/ticker/listing/${fallbackId}`);
                          }
                        }
                      }}
                    >
                      {/* Mobile Layout */}
                      <div className="flex items-start sm:items-center justify-between w-full gap-3">\n                        {/* Token Info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <Avatar
                            src={getTickerImage(ticker)}
                            alt={ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || ticker?.dex_id}
                            size="sm"
                            className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 object-cover"
                            onError={(e: any) => {
                              const target = e.target;
                              const symbol = ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || 'T';
                              target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
                            }}
                          />
                          <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-white font-bold text-base sm:text-lg">
                                {ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || "UNKNOWN"}
                              </span>
                              <span className="text-gray-400 text-xs sm:text-sm">
                                /{ticker?.quote_token?.symbol || "USD"}
                              </span>
                              {isNewlyListed(ticker) && (
                                <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                                  NEW
                                </span>
                              )}
                            </div>
                            <span className="text-gray-400 text-xs sm:text-sm truncate">
                              {ticker?.base_token?.name || ticker?.name || ticker?.base_token?.symbol || ticker?.symbol || "Unknown Token"}
                            </span>
                          </div>
                        </div>

                        {/* Price & Actions */}
                        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                          <div className="text-right">
                            {(ticker.price_usd !== undefined && ticker.price_usd !== null) ? (
                              <span className="text-green-400 text-sm sm:text-base font-mono font-semibold block">
                                ${Number(ticker.price_usd).toFixed(4)}
                              </span>
                            ) : ticker?.trading_data?.price_usd ? (
                              <span className="text-green-400 text-sm sm:text-base font-mono font-semibold block">
                                ${Number(ticker.trading_data.price_usd).toFixed(4)}
                              </span>
                            ) : (
                              <span className="text-gray-500 text-xs sm:text-sm">
                                N/A
                              </span>
                            )}
                          </div>
                          {isFavoriteTicker && (
                            <IconButton
                              className="rounded-full w-8 h-8 sm:w-10 sm:h-10"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFav(ticker);
                              }}
                              color="red"
                              size="sm"
                              ripple={false}
                            >
                              <FaRegTrashAlt className="w-3 h-3 sm:w-4 sm:h-4" />
                            </IconButton>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-secondary mb-4">Your watchlist is empty</p>
                <p className="text-muted text-sm">Add tokens to track your favorites</p>
              </div>
            )
          ) : (
            <div className="py-8">
              <SignIn />
            </div>
          )}
        </Card>
      </main>

      {/* Ads Bottom */}
      <Ads placement="bottom" />

      {/* Footer */}
      <Footer />
    </div>
  );
}
