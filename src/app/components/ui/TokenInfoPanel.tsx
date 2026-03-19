"use client";
import React, { useState } from "react";
import { Avatar } from "@material-tailwind/react";
import { FaGlobe, FaHeart, FaRegHeart, FaRocket, FaShieldAlt } from "react-icons/fa";
import { FaSquareXTwitter, FaTelegram } from "react-icons/fa6";
import { IoCopy } from "react-icons/io5";
import { BiLinkExternal } from "react-icons/bi";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  const [tradeTab, setTradeTab] = useState<"buy" | "sell">("buy");
  const [tradeAmount, setTradeAmount] = useState("");
  const { isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { toggleFav, isFavorite } = useFavTickers();
  const router = useRouter();

  const createTickerForFavorites = () => {
    if (!pairDetails) return null;
    const isNewlyListedToken = !pairDetails.pair_address && pairDetails.base_token?.address;
    const actualTokenAddress = pairDetails.base_token?.address || pairAddress;
    const actualPairAddress = pairDetails.pair_address || (isNewlyListedToken ? "" : pairAddress);
    const numericId = pairDetails.id
      ? typeof pairDetails.id === "string" ? parseInt(pairDetails.id) : pairDetails.id
      : parseInt(id);
    return {
      id: numericId,
      chain_id: chainId,
      dex_id: pairDetails.dex_id || "unknown",
      token_address: actualTokenAddress,
      symbol: base_token?.symbol || pairDetails.symbol || "UNKNOWN",
      pair_address: actualPairAddress,
      base_token: { name: base_token?.name || "Unknown Token", symbol: base_token?.symbol || "UNKNOWN", address: actualTokenAddress },
      quote_token: { name: quote_token?.name || "USD", symbol: quote_token?.symbol || "USD", address: quote_token?.address || "" },
      price_native: pairDetails.price_native || "0",
      price_usd: pairDetails.price_usd || "0",
      info: { imageUrl: info?.imageUrl, socials: info?.socials || [], websites: info?.websites || [] },
      txns: pairDetails.txns || { h1:{buys:0,sells:0}, h6:{buys:0,sells:0}, m5:{buys:0,sells:0}, h24:{buys:0,sells:0} },
      volume: pairDetails.volume || { h1:0, h6:0, m5:0, h24:0 },
      price_change: pairDetails.price_change || { h1:0, h6:0, m5:0, h24:0 },
      liquidity: pairDetails.liquidity || { usd:0, base:0, quote:0 },
      fdv: pairDetails.fdv || "0",
      market_cap: pairDetails.market_cap || "0",
      pair_created_at: pairDetails.pair_created_at || new Date().toISOString(),
      boost_end_timestamp: pairDetails.boost_end_timestamp || null,
      updated_at: pairDetails.updated_at || new Date().toISOString(),
      created_at: pairDetails.created_at || new Date().toISOString(),
    };
  };

  const tickerForFavorites = createTickerForFavorites();
  const isFavoriteTicker = tickerForFavorites ? isFavorite(tickerForFavorites) : false;

  const networkIcon =
    chainId === "ethereum" ? "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg"
    : chainId === "bsc" ? "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040"
    : "https://cdn.worldvectorlogo.com/logos/solana.svg";

  const dexId = (pairDetails?.dex_id || "").toLowerCase();
  const tokenAddress = base_token?.address || "";
  const SOL_MINT = "So11111111111111111111111111111111111111112";

  const dexName =
    chainId === "solana"
      ? dexId.includes("pumpswap") ? "PumpSwap"
        : dexId.includes("raydium") ? "Raydium"
        : dexId.includes("orca") ? "Orca"
        : dexId.includes("jupiter") ? "Jupiter"
        : dexId.includes("pump") ? "Pump.fun"
        : "Raydium"
      : chainId === "bsc" ? "PancakeSwap" : "Uniswap";

  const dexUrl = (() => {
    if (chainId === "solana") {
      if (dexId.includes("pump") && !dexId.includes("pumpswap"))
        return `https://pump.fun/${tokenAddress}`;
      if (dexId.includes("orca"))
        return `https://www.orca.so/?tokenIn=${SOL_MINT}&tokenOut=${tokenAddress}`;
      if (dexId.includes("jupiter"))
        return `https://jup.ag/swap/SOL-${tokenAddress}`;
      // Raydium (default for Solana, including pumpswap which migrates to Raydium)
      return `https://raydium.io/swap/?inputMint=${SOL_MINT}&outputMint=${tokenAddress}`;
    }
    if (chainId === "bsc")
      return `https://pancakeswap.finance/swap?outputCurrency=${tokenAddress}`;
    if (chainId === "base")
      return `https://app.uniswap.org/swap?outputCurrency=${tokenAddress}&chain=base`;
    if (chainId === "polygon")
      return `https://app.uniswap.org/swap?outputCurrency=${tokenAddress}&chain=polygon`;
    return `https://app.uniswap.org/swap?outputCurrency=${tokenAddress}&chain=ethereum`;
  })();

  const formatAddress = (address: string) => {
    if (!address || address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatNum = (raw: number | string | null | undefined) => {
    const num = Number(raw);
    if (!raw || isNaN(num)) return "N/A";
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(1)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatPct = (raw: number | string | null | undefined, short = false) => {
    const v = Number(raw);
    if (raw === undefined || raw === null || isNaN(v)) return "N/A";
    const abs = Math.abs(v);
    let str: string;
    if (abs >= 1_000_000) str = `${(v / 1_000_000).toFixed(1)}M`;
    else if (abs >= 10_000) str = `${(v / 1_000).toFixed(1)}K`;
    else if (abs >= 1_000) str = `${(v / 1_000).toFixed(2)}K`;
    else str = `${v.toFixed(2)}`;
    return v > 0 ? `+${str}%` : `${str}%`;
  };

  const pctColor = (v: any) => Number(v) >= 0 ? "text-green-400" : "text-red-400";

  const getPrice = () => {
    const p = pairDetails?.price_usd || pairDetails?.trading_data?.price_usd;
    if (!p) return "N/A";
    const n = Number(p);
    if (n < 0.0001) return `$${n.toFixed(8)}`;
    if (n < 1) return `$${n.toFixed(6)}`;
    return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`;
  };

  const getLiquidity = () => {
    if (pairDetails?.liquidity?.usd) return formatNum(pairDetails.liquidity.usd);
    try { const d = JSON.parse(pairDetails?.trading_data?.liquidity || "{}"); return d.usd ? formatNum(d.usd) : "N/A"; }
    catch { return "N/A"; }
  };

  const h24Change = pairDetails?.price_change?.h24 ?? 0;

  const PLATFORM_FEE = 0.0025;
  const estimatedFee = tradeAmount ? (parseFloat(tradeAmount) * PLATFORM_FEE).toFixed(4) : null;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("Copied!");
      setTimeout(() => setCopyMessage(null), 2000);
    } catch { setCopyMessage("Failed to copy"); }
  };

  const handleTrade = () => {
    if (!isConnected) { open(); return; }
    window.open(dexUrl, "_blank");
  };

  const txns24 = pairDetails?.txns?.h24;
  const totalTxns = txns24 ? txns24.buys + txns24.sells : null;
  const buysRatio = totalTxns ? Math.round((txns24.buys / totalTxns) * 100) : 50;

  return (
    <div className="flex flex-col gap-3 h-fit">

      {/* Token Header */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-shrink-0">
            <Avatar
              src={info?.imageUrl || `https://ui-avatars.com/api/?name=${base_token?.symbol || "T"}&background=random&color=fff&size=128`}
              alt={base_token?.symbol}
              size="md"
              className="w-12 h-12 border-2 border-gray-600"
            />
            <img src={networkIcon} alt={chainId} className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border border-gray-700 bg-gray-900" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-white font-bold text-lg leading-tight truncate">{base_token?.symbol || "???"}</h2>
              {pairDetails?.is_boosted && (
                <span className="text-yellow-400 text-xs font-semibold bg-yellow-400/10 border border-yellow-400/30 px-1.5 py-0.5 rounded-full"> Boosted</span>
              )}
            </div>
            <p className="text-gray-400 text-xs truncate">{base_token?.name || "Unknown Token"}</p>
            <p className="text-gray-500 text-xs">
              {chainId === "solana" ? "Solana" : chainId === "bsc" ? "BNB Chain" : "Ethereum"}  <span className="text-gray-400">{dexName}</span>
            </p>
          </div>
        </div>

        {/* Socials */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {info?.websites?.length > 0 && (
            <Link href={info.websites[0].url} target="_blank">
              <button className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-gray-300 hover:text-white border border-gray-700 hover:border-gray-500 transition-colors" style={{ backgroundColor: "#16161C" }}>
                <FaGlobe className="w-3 h-3" /> Website
              </button>
            </Link>
          )}
          {info?.socials?.map((s: any, i: number) => (
            <Link key={i} href={s.url} target="_blank">
              <button className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-gray-300 hover:text-white border border-gray-700 hover:border-gray-500 transition-colors" style={{ backgroundColor: "#16161C" }}>
                {s.type === "telegram" ? <FaTelegram className="w-3 h-3" /> : <FaSquareXTwitter className="w-3 h-3" />}
                <span className="capitalize">{s.type}</span>
              </button>
            </Link>
          ))}
        </div>

        {/* Price */}
        <div className="mb-1">
          <span className="text-white font-bold text-2xl">{getPrice()}</span>
          <span className={`ml-2 text-sm font-semibold ${pctColor(h24Change)}`}>{formatPct(h24Change)} 24H</span>
        </div>
        <p className="text-gray-500 text-xs mb-3">
          {pairDetails?.price_native ? `${Number(pairDetails.price_native).toFixed(8)} ${quote_token?.symbol || "SOL"}` : ""}
        </p>

        {/* Watchlist */}
        <div className="flex gap-2">
          <button
            onClick={() => tickerForFavorites && toggleFav(tickerForFavorites)}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold border border-gray-600 hover:bg-gray-700 transition-colors text-gray-300"
            style={{ backgroundColor: "#16161C" }}
          >
            {isFavoriteTicker ? <FaHeart className="text-red-400" /> : <FaRegHeart />} Watchlist
          </button>
        </div>
      </div>

      {/* Buy / Sell Panel */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4">
        <div className="flex rounded-lg overflow-hidden mb-4 border border-gray-700">
          <button
            onClick={() => setTradeTab("buy")}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors ${tradeTab === "buy" ? "bg-green-500 text-white" : "text-gray-400 hover:text-white"}`}
          >
             Buy
          </button>
          <button
            onClick={() => setTradeTab("sell")}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors ${tradeTab === "sell" ? "bg-red-500 text-white" : "text-gray-400 hover:text-white"}`}
          >
             Sell
          </button>
        </div>

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">
            {tradeTab === "buy" ? `Amount (${quote_token?.symbol || "SOL"})` : `Amount (${base_token?.symbol || "Token"})`}
          </label>
          <div className="flex items-center bg-black/30 border border-gray-700 rounded-lg px-3 py-2.5 focus-within:border-gray-500">
            <input
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              placeholder="0.00"
              className="bg-transparent text-white text-sm w-full outline-none"
            />
            <span className="text-gray-400 text-xs ml-2 flex-shrink-0">
              {tradeTab === "buy" ? quote_token?.symbol || "SOL" : base_token?.symbol || "TOKEN"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 mb-4">
          {["0.1", "0.25", "0.5", "1"].map((v) => (
            <button
              key={v}
              onClick={() => setTradeAmount(v)}
              className="py-1.5 rounded text-xs font-medium text-gray-300 hover:text-white border border-gray-700 hover:border-gray-500 transition-colors"
              style={{ backgroundColor: "#16161C" }}
            >{v}</button>
          ))}
        </div>

        {estimatedFee && (
          <div className="mb-3 px-3 py-2 rounded-lg border border-blue-500/20 text-xs text-blue-300" style={{ backgroundColor: "#0D1B2A" }}>
            Platform fee (0.25%): ~{estimatedFee} {tradeTab === "buy" ? quote_token?.symbol || "SOL" : base_token?.symbol}
          </div>
        )}

        <button
          onClick={handleTrade}
          className={`w-full py-3 rounded-lg font-bold text-sm transition-all ${tradeTab === "buy" ? "bg-green-500 hover:bg-green-400 text-white" : "bg-red-500 hover:bg-red-400 text-white"}`}
        >
          {isConnected ? `${tradeTab === "buy" ? "Buy" : "Sell"} on ${dexName} ` : "Connect Wallet"}
        </button>

        <div className="mt-3 flex items-start gap-1.5 text-xs text-gray-500">
          <FaShieldAlt className="w-3 h-3 mt-0.5 flex-shrink-0 text-gray-600" />
          <span>
            Ticker Booster charges a <span className="text-gray-400">0.25% platform fee</span> on trades via our interface. You will be redirected to {dexName} to complete the transaction.
          </span>
        </div>
      </div>

      {/* Key Metrics */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4">
        <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Token Stats</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "LIQUIDITY", value: getLiquidity() },
            { label: "FDV", value: pairDetails?.fdv ? formatNum(Number(pairDetails.fdv)) : "N/A" },
            { label: "MKT CAP", value: pairDetails?.market_cap ? formatNum(Number(pairDetails.market_cap)) : "N/A" },
            { label: "24H VOL", value: pairDetails?.volume?.h24 ? formatNum(pairDetails.volume.h24) : "N/A" },
          ].map((m) => (
            <div key={m.label} className="rounded-lg p-2.5" style={{ backgroundColor: "#16161C" }}>
              <p className="text-gray-500 text-xs">{m.label}</p>
              <p className="text-white text-sm font-semibold">{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Price Changes */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4">
        <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Price Change</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "5M", v: pairDetails?.price_change?.m5 },
            { label: "1H", v: pairDetails?.price_change?.h1 },
            { label: "6H", v: pairDetails?.price_change?.h6 },
            { label: "24H", v: pairDetails?.price_change?.h24 },
          ].map((item) => (
            <div key={item.label} className="text-center rounded-lg py-2 px-2 min-w-0" style={{ backgroundColor: "#16161C" }}>
              <p className="text-gray-500 text-xs mb-0.5">{item.label}</p>
              <p className={`text-xs font-bold leading-tight break-all ${pctColor(item.v)}`} title={formatPct(item.v)}>{formatPct(item.v)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Transactions */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4">
        <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3">Transactions (24H)</h3>
        {txns24 && (
          <div className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-green-400 font-semibold">B {txns24.buys?.toLocaleString()}</span>
              <span className="text-red-400 font-semibold">S {txns24.sells?.toLocaleString()}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-red-900/40">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${buysRatio}%` }} />
            </div>
          </div>
        )}
        <div className="space-y-2">
          {[
            { label: "Total TXNs", value: totalTxns?.toLocaleString() },
            { label: "Buys", value: txns24?.buys?.toLocaleString(), color: "text-green-400" },
            { label: "Sells", value: txns24?.sells?.toLocaleString(), color: "text-red-400" },
            { label: "Vol 1H", value: pairDetails?.volume?.h1 ? formatNum(pairDetails.volume.h1) : "N/A" },
            { label: "Vol 6H", value: pairDetails?.volume?.h6 ? formatNum(pairDetails.volume.h6) : "N/A" },
            { label: "Makers", value: pairDetails?.makers?.toLocaleString?.() },
          ].map((row) => (
            <div key={row.label} className="flex justify-between items-center text-xs">
              <span className="text-gray-500">{row.label}</span>
              <span className={row.color || "text-white"}>{row.value ?? "N/A"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Contract + Explorer + Boost */}
      <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl p-4 space-y-2">
        <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Contract</h3>
        <button
          onClick={() => handleCopy(base_token?.address || pairAddress)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-gray-700 hover:border-gray-500 transition-colors text-xs"
          style={{ backgroundColor: "#16161C" }}
        >
          <span className="text-gray-300 font-mono truncate">{formatAddress(base_token?.address || pairAddress)}</span>
          <IoCopy className="w-3.5 h-3.5 text-gray-500 ml-2 flex-shrink-0" />
        </button>

        <Link href={
          chainId === "solana" ? `https://solscan.io/token/${base_token?.address}`
          : chainId === "bsc" ? `https://bscscan.com/token/${base_token?.address}`
          : `https://etherscan.io/token/${base_token?.address}`
        } target="_blank">
          <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 transition-colors mt-1" style={{ backgroundColor: "#16161C" }}>
            <BiLinkExternal className="w-3.5 h-3.5" /> View on Explorer
          </button>
        </Link>

        <button
          onClick={() => router.push("/pay/trending")}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white transition-all"
        >
          <FaRocket className="w-3.5 h-3.5" /> Boost to Trending
        </button>
      </div>

      {copyMessage && <GetAlert message={copyMessage} type="success" open={true} />}
    </div>
  );
}