"use client";
import React, { useState } from "react";
import {
  Typography,
  Button,
  Avatar,
  Dialog,
  DialogHeader,
  DialogBody,
  IconButton,
} from "@material-tailwind/react";
import { FaGlobe, FaHeart, FaRegHeart, FaBell, FaRocket } from "react-icons/fa";
import { FaSquareXTwitter, FaTelegram } from "react-icons/fa6";
import { IoCopy } from "react-icons/io5";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OkxDexWidget from "@/app/components/swap/OkxDexWidget";
import { useAppKitAccount, useAppKit } from "@reown/appkit/react";
import { GetAlert } from "./GetAlert";
import { useFavTickers } from "@/app/utils/useFavTickers";

interface TokenInfoPanelProps {
  id: string;
  info: any;
  base_token: any;
  quote_token: any;
  chainId: string;
  pairAddress: string;
  pairDetails: any;
}

export default function TokenInfoPanel({
  id,
  info,
  base_token,
  quote_token,
  chainId,
  pairAddress,
  pairDetails,
}: TokenInfoPanelProps) {
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { toggleFav, isFavorite } = useFavTickers();
  const router = useRouter();

  const handleOpen = () => setOpenModal((cur) => !cur);
  
  // Create a properly formatted Ticker object for favorites
  const createTickerForFavorites = () => {
    if (!pairDetails) return null;
    
    // For newly listed tokens, the pairAddress might actually be the contract address
    // We need to distinguish between these for proper routing
    const isNewlyListedToken = !pairDetails.pair_address && pairDetails.base_token?.address;
    const actualTokenAddress = pairDetails.base_token?.address || pairAddress;
    const actualPairAddress = pairDetails.pair_address || (isNewlyListedToken ? "" : pairAddress);
    
    console.log('Creating ticker for favorites:', {
      id: id,
      pairDetailsId: pairDetails.id,
      isNewlyListedToken,
      actualTokenAddress,
      actualPairAddress,
      pairAddress,
      pairDetails
    });
    
    // Ensure ID is a number as required by the Ticker interface
    const numericId = pairDetails.id ? (typeof pairDetails.id === 'string' ? parseInt(pairDetails.id) : pairDetails.id) : parseInt(id);
    
    return {
      id: numericId,
      chain_id: chainId,
      dex_id: pairDetails.dex_id || "unknown",
      token_address: actualTokenAddress,
      contract_address: actualTokenAddress,
      symbol: base_token?.symbol || pairDetails.symbol || "UNKNOWN",
      pair_address: actualPairAddress,
      // Add flag to indicate this is a newly listed token
      category: pairDetails.category || (isNewlyListedToken ? "newly_listed" : undefined),
      network: chainId,
      ticker: base_token?.symbol || pairDetails.symbol || "UNKNOWN",
      name: base_token?.name || "Unknown Token",
      base_token: {
        name: base_token?.name || "Unknown Token",
        symbol: base_token?.symbol || "UNKNOWN",
        address: actualTokenAddress,
      },
      quote_token: {
        name: quote_token?.name || "USD",
        symbol: quote_token?.symbol || "USD",
        address: quote_token?.address || "",
      },
      price_native: pairDetails.price_native || "0",
      price_usd: pairDetails.price_usd || pairDetails.trading_data?.price_usd || "0",
      info: {
        imageUrl: info?.imageUrl,
        socials: info?.socials || [],
        websites: info?.websites || [],
      },
      // Add other required fields with defaults
      txns: pairDetails.txns || { h1: { buys: 0, sells: 0 }, h6: { buys: 0, sells: 0 }, m5: { buys: 0, sells: 0 }, h24: { buys: 0, sells: 0 } },
      volume: pairDetails.volume || { h1: 0, h6: 0, m5: 0, h24: 0 },
      price_change: pairDetails.price_change || { h1: 0, h6: 0, m5: 0, h24: 0 },
      liquidity: pairDetails.liquidity || { usd: 0, base: 0, quote: 0 },
      fdv: pairDetails.fdv || "0",
      market_cap: pairDetails.market_cap || "0",
      pair_created_at: pairDetails.pair_created_at || new Date().toISOString(),
      boost_end_timestamp: pairDetails.boost_end_timestamp || null,
      updated_at: pairDetails.updated_at || new Date().toISOString(),
      created_at: pairDetails.created_at || new Date().toISOString(),
      // Add fields specific to newly listed tokens
      trading_data: pairDetails.trading_data,
    };
  };

  const tickerForFavorites = createTickerForFavorites();
  const isFavoriteTicker = tickerForFavorites ? isFavorite(tickerForFavorites) : false;

  const networkIcon =
    chainId === "ethereum"
      ? "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg"
      : chainId === "bsc"
      ? "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040"
      : "https://cdn.worldvectorlogo.com/logos/solana.svg";

  const formatAddress = (address: string) => {
    if (!address || address.length < 6) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatNumber = (raw: number | string | null | undefined) => {
    const num = Number(raw);
    if (!raw || isNaN(num)) return "$0.00";
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatPercentage = (raw: number | string | null | undefined) => {
    const value = Number(raw);
    if (!raw || isNaN(value)) return "0.00%";
    const formatted = value > 0 ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`;
    return formatted;
  };

  // Helper functions to get data from either pairDetails or listing data
  const getPrice = () => {
    if (pairDetails?.price_usd) {
      return `$${Number(pairDetails.price_usd).toFixed(6)}`;
    }
    // Try to get from listing trading_data if available
    if (pairDetails?.trading_data?.price_usd) {
      return `$${Number(pairDetails.trading_data.price_usd).toFixed(6)}`;
    }
    return "N/A";
  };

  const getLiquidity = () => {
    if (pairDetails?.liquidity?.usd) {
      return formatNumber(pairDetails.liquidity.usd);
    }
    if (pairDetails?.trading_data?.liquidity) {
      try {
        const liquidityData = JSON.parse(pairDetails.trading_data.liquidity);
        return liquidityData.usd ? formatNumber(liquidityData.usd) : "N/A";
      } catch (e) {
        return "N/A";
      }
    }
    return "N/A";
  };

  const getFdv = () => {
    if (pairDetails?.fdv) {
      return formatNumber(pairDetails.fdv);
    }
    if (pairDetails?.trading_data?.fdv) {
      return formatNumber(Number(pairDetails.trading_data.fdv));
    }
    return "N/A";
  };

  const getMarketCap = () => {
    if (pairDetails?.market_cap) {
      return formatNumber(Number(pairDetails.market_cap));
    }
    if (pairDetails?.trading_data?.market_cap) {
      return formatNumber(Number(pairDetails.trading_data.market_cap));
    }
    return "N/A";
  };

  const getVolume = () => {
    if (pairDetails?.volume?.h24) {
      return formatNumber(pairDetails.volume.h24);
    }
    if (pairDetails?.trading_data?.volume) {
      try {
        const volumeData = JSON.parse(pairDetails.trading_data.volume);
        return volumeData.h24 ? formatNumber(volumeData.h24) : "N/A";
      } catch (e) {
        return "N/A";
      }
    }
    return "N/A";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pairAddress);
      setCopyMessage("Address copied!");
      setTimeout(() => setCopyMessage(null), 2000);
    } catch (error) {
      setCopyMessage("Failed to copy");
    }
  };

  return (
    <>
      {/* Swap Modal */}
      <Dialog
        className="bg-black overflow-auto"
        size="xs"
        open={openModal}
        handler={handleOpen}
      >
        <DialogHeader className="justify-between items-center">
          <div>
            <Typography variant="h5" color="white">
              🔥 Ready to swap?
            </Typography>
            <Typography color="gray" variant="paragraph">
              Make sure to connect your wallet before swapping.
            </Typography>
          </div>
          <IconButton
            color="blue-gray"
            size="sm"
            variant="text"
            onClick={handleOpen}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </IconButton>
        </DialogHeader>
        <DialogBody className="overflow-y-scroll !px-5">
          <OkxDexWidget chainId={chainId} tokenAddress={base_token?.address} />
        </DialogBody>
      </Dialog>

      {/* Token Info Panel */}
      <div style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg h-fit">
        {/* Token Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="relative">
            <Avatar
              src={info?.imageUrl || `https://ui-avatars.com/api/?name=${base_token?.symbol || 'Token'}&background=random`}
              alt="Token Logo"
              size="md"
              className="w-12 h-12"
            />
            <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5">
              <img
                src={networkIcon}
                alt="Network"
                className="w-3 h-3 rounded-full"
              />
            </div>
          </div>
          <div className="flex-1">
            <Typography variant="h6" color="white" className="font-bold text-lg">
              {base_token?.symbol || "Unknown"}
            </Typography>
            <Typography color="gray" className="text-sm">
              {base_token?.name || "Unknown Token"}
            </Typography>
          </div>
        </div>

        {/* Social Links */}
        <div className="flex space-x-2 mb-4">
          {info?.websites?.length > 0 && (
            <Link href={info.websites[0].url} target="_blank">
              <Button size="sm" className="p-2" style={{ backgroundColor: '#1D1C23' }}>
                <FaGlobe className="w-4 h-4" />
              </Button>
            </Link>
          )}
          {info?.socials?.map((social: any, index: number) => (
            <Link key={index} href={social.url} target="_blank">
              <Button size="sm" className="p-2" style={{ backgroundColor: '#1D1C23' }}>
                {social.type === "telegram" ? (
                  <FaTelegram className="w-4 h-4" />
                ) : (
                  <FaSquareXTwitter className="w-4 h-4" />
                )}
              </Button>
            </Link>
          ))}
        </div>

        {/* Price Section */}
        <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: '#1D1C23' }}>
          <Typography color="gray" className="text-xs uppercase tracking-wide mb-1">
            Price USD
          </Typography>
          <Typography variant="h5" color="white" className="font-bold">
            {getPrice()}
          </Typography>
          <Typography color="gray" className="text-sm">
            {pairDetails?.price_native ? `${Number(pairDetails.price_native).toFixed(8)} ${quote_token?.symbol}` : "N/A"}
          </Typography>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
            <Typography color="gray" className="text-xs">LIQUIDITY</Typography>
            <Typography color="white" className="text-sm font-semibold">
              {getLiquidity()}
            </Typography>
          </div>
          <div className="p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
            <Typography color="gray" className="text-xs">FDV</Typography>
            <Typography color="white" className="text-sm font-semibold">
              {getFdv()}
            </Typography>
          </div>
          <div className="p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
            <Typography color="gray" className="text-xs">MKT CAP</Typography>
            <Typography color="white" className="text-sm font-semibold">
              {getMarketCap()}
            </Typography>
          </div>
          <div className="p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
            <Typography color="gray" className="text-xs">24H VOL</Typography>
            <Typography color="white" className="text-sm font-semibold">
              {getVolume()}
            </Typography>
          </div>
        </div>

        {/* Performance */}
        <div className="mb-4">
          <Typography color="gray" className="text-xs uppercase tracking-wide mb-2">
            Performance
          </Typography>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "5M", value: pairDetails?.price_change?.m5 },
              { label: "1H", value: pairDetails?.price_change?.h1 },
              { label: "6H", value: pairDetails?.price_change?.h6 },
              { label: "24H", value: pairDetails?.price_change?.h24 },
            ].map((item) => (
              <div key={item.label} className="text-center p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
                <Typography color="gray" className="text-xs">{item.label}</Typography>
                <Typography
                  className={`text-sm font-semibold ${
                    item.value >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {item.value !== undefined ? formatPercentage(item.value) : "N/A"}
                </Typography>
              </div>
            ))}
          </div>
        </div>

        {/* Trading Data */}
        <div className="mb-4">
          <Typography color="gray" className="text-xs uppercase tracking-wide mb-2">
            Trading Data
          </Typography>
          <div className="space-y-2">
            <div className="flex justify-between p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
              <Typography color="gray" className="text-xs">TXNS</Typography>
              <Typography color="white" className="text-sm">
                {pairDetails?.txns?.h24 ? 
                  (pairDetails.txns.h24.buys + pairDetails.txns.h24.sells).toLocaleString() : "N/A"}
              </Typography>
            </div>
            <div className="flex justify-between p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
              <Typography color="gray" className="text-xs">BUYS</Typography>
              <Typography color="green" className="text-sm">
                {pairDetails?.txns?.h24?.buys || "N/A"}
              </Typography>
            </div>
            <div className="flex justify-between p-2 rounded" style={{ backgroundColor: '#1D1C23' }}>
              <Typography color="gray" className="text-xs">SELLS</Typography>
              <Typography color="red" className="text-sm">
                {pairDetails?.txns?.h24?.sells || "N/A"}
              </Typography>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="flex space-x-2">
            <Button
              onClick={() => tickerForFavorites && toggleFav(tickerForFavorites)}
              size="sm"
              className="flex-1 bg-gray-700 hover:bg-gray-600 flex items-center justify-center space-x-1"
            >
              {isFavoriteTicker ? <FaHeart className="w-4 h-4" /> : <FaRegHeart className="w-4 h-4" />}
              <span>Watchlist</span>
            </Button>
            <Button
              size="sm"
              className="bg-gray-700 hover:bg-gray-600 p-2"
            >
              <FaBell className="w-4 h-4" />
            </Button>
          </div>
          
          <Button
            onClick={() => {
              if (isConnected) {
                handleOpen();
              } else {
                open();
              }
            }}
            className="w-full bg-tickerGreen hover:bg-tickerGreenHover text-black font-semibold"
          >
            Trade on {chainId === "solana" ? "Raydium" : "Uniswap"}
          </Button>
          
          {/* Boost Button */}
          <Button
            onClick={() => router.push("/pay/trending")}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold flex items-center justify-center gap-2"
          >
            <FaRocket className="w-4 h-4" />
            Boost to Trending
          </Button>
          
          <Button
            onClick={handleCopy}
            variant="outlined"
            size="sm"
            className="w-full border-gray-600 text-gray-300 hover:bg-gray-800 flex items-center justify-center space-x-2"
          >
            <span>{formatAddress(pairAddress)}</span>
            <IoCopy className="w-4 h-4" />
          </Button>
        </div>

        {copyMessage && (
          <GetAlert message={copyMessage} type="success" open={true} />
        )}
      </div>
    </>
  );
}
