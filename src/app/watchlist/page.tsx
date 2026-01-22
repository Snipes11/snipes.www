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
                    className="flex items-center justify-between w-full mb-3 p-3 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer relative"
                    style={{ 
                      userSelect: 'none',
                      pointerEvents: 'auto',
                      zIndex: 1
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      
                      console.log('Ticker clicked:', ticker);
                      console.log('Available fields:', Object.keys(ticker));
                      console.log('Ticker ID type:', typeof ticker.id, ticker.id);
                      
                      // Handle routing for both regular tickers and newly listed tokens
                      if (ticker.pair_address && ticker.chain_id) {
                        // Regular ticker with pair data
                        console.log('Routing to pair page:', ticker.chain_id, ticker.pair_address);
                        router.push(
                          `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
                        );
                      } else if (ticker.id || ticker.id === 0) {
                        // Newly listed token - route to listing page using just the ID
                        console.log('Routing to listing page:', ticker.id);
                        router.push(`/ticker/listing/${ticker.id}`);
                      } else {
                        console.warn('Unable to route - missing required ticker data:', ticker);
                        // Fallback: try using any available identifier
                        const fallbackId = ticker.id || (ticker as any).ticker_id || (ticker as any).listing_id;
                        if (fallbackId || fallbackId === 0) {
                          console.log('Using fallback ID:', fallbackId);
                          router.push(`/ticker/listing/${fallbackId}`);
                        } else {
                          console.error('No valid ID found for routing:', ticker);
                        }
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={getTickerImage(ticker)}
                        alt={ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || ticker?.dex_id}
                        size="sm"
                        className="w-10 h-10 flex-shrink-0 object-cover"
                        onError={(e: any) => {
                          const target = e.target;
                          const currentSrc = target.src;
                          
                          // Cascading fallback strategy
                          const tokenAddress = ticker?.token_address || ticker?.base_token?.address || ticker?.contract_address;
                          const chain = ticker?.chain_id?.toLowerCase() || ticker?.network?.toLowerCase() || 'solana';
                          const symbol = ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || 'T';
                          
                          if (tokenAddress && !currentSrc.includes('dexscreener')) {
                            // First fallback: DexScreener CDN
                            target.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${tokenAddress}.png`;
                          } else if (!currentSrc.includes('ui-avatars')) {
                            // Final fallback: generated avatar
                            target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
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
                            {ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || "UNKNOWN"}
                          </span>
                          <span className="text-gray-400 text-sm">
                            /{ticker?.quote_token?.symbol || "USD"}
                          </span>
                          {/* Add indicator for newly listed tokens (within 7 days) */}
                          {isNewlyListed(ticker) && (
                            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                              NEW
                            </span>
                          )}
                        </div>
                        <span className="text-gray-400 text-sm">
                          {ticker?.base_token?.name || ticker?.name || ticker?.base_token?.symbol || ticker?.symbol || "Unknown Token"}
                        </span>
                        {/* Display price with fallback for newly listed tokens */}
                        {(ticker.price_usd !== undefined && ticker.price_usd !== null) ? (
                          <span className="text-green-400 text-sm font-mono">
                            ${Number(ticker.price_usd).toFixed(4)}
                          </span>
                        ) : ticker?.trading_data?.price_usd ? (
                          <span className="text-green-400 text-sm font-mono">
                            ${Number(ticker.trading_data.price_usd).toFixed(4)}
                          </span>
                        ) : (
                          <span className="text-gray-500 text-sm">
                            Price not available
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
