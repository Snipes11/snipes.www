"use client";
import React, { useState, useEffect, useCallback } from "react";
import { BiLinkExternal } from "react-icons/bi";
import { FiRefreshCw } from "react-icons/fi";

interface TokenActivityTabsProps {
  chainId: string;
  pairAddress: string;
  tokenAddress: string;
  quoteSymbol?: string;
  baseSymbol?: string;
}

/* ── GeckoTerminal chain slug map ────────────────────────────── */
const geckoChain: Record<string, string> = {
  ethereum: "eth",
  bsc: "bsc",
  solana: "solana",
  polygon: "polygon_pos",
  avalanche: "avax",
  arbitrum: "arbitrum",
  base: "base",
  optimism: "optimism",
};

/* ── BubbleMaps chain slug map ───────────────────────────────── */
const bubbleChain: Record<string, string> = {
  ethereum: "eth",
  bsc: "bsc",
  solana: "sol",
  polygon: "matic",
  avalanche: "avax",
  arbitrum: "arbi",
  fantom: "ftm",
  base: "base",
};

/* ── Explorer tx link ─────────────────────────────────────────── */
const txLink = (chainId: string, hash: string) => {
  if (chainId === "solana") return `https://solscan.io/tx/${hash}`;
  if (chainId === "bsc") return `https://bscscan.com/tx/${hash}`;
  return `https://etherscan.io/tx/${hash}`;
};

const walletLink = (chainId: string, addr: string) => {
  if (chainId === "solana") return `https://solscan.io/account/${addr}`;
  if (chainId === "bsc") return `https://bscscan.com/address/${addr}`;
  return `https://etherscan.io/address/${addr}`;
};

const shortAddr = (a: string) => a ? `${a.slice(0, 4)}...${a.slice(-4)}` : "—";

const fmt = (n: number | string | null | undefined, prefix = "") => {
  const v = Number(n);
  if (!n || isNaN(v)) return "—";
  if (v >= 1e9) return `${prefix}${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `${prefix}${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `${prefix}${(v / 1e3).toFixed(1)}K`;
  return `${prefix}${v.toFixed(2)}`;
};

const timeAgo = (ts: string) => {
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

/* ── Component ───────────────────────────────────────────────── */
type Tab = "txns" | "traders" | "holders" | "bubbles";

export default function TokenActivityTabs({
  chainId,
  pairAddress,
  tokenAddress,
  quoteSymbol = "SOL",
  baseSymbol = "TOKEN",
}: TokenActivityTabsProps) {
  const [tab, setTab] = useState<Tab>("txns");
  const [txns, setTxns] = useState<any[]>([]);
  const [traders, setTraders] = useState<any[]>([]);
  const [holders, setHolders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const network = geckoChain[chainId?.toLowerCase()] || chainId?.toLowerCase() || "solana";
  const bubbleNetwork = bubbleChain[chainId?.toLowerCase()] || "sol";

  /* ── Fetch txns ─────────────────────────────────────────────── */
  const fetchTxns = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/gecko/trades/${network}/${pairAddress}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setTxns(json?.data || []);
    } catch {
      setError("Could not load transactions.");
    } finally { setLoading(false); }
  }, [network, pairAddress]);

  /* ── Fetch top traders ──────────────────────────────────────── */
  const fetchTraders = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/gecko/traders/${network}/${pairAddress}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setTraders(json?.data || []);
    } catch {
      setError("Could not load top traders.");
    } finally { setLoading(false); }
  }, [network, pairAddress]);

  /* ── Fetch token holders (GeckoTerminal token info) ─────────── */
  const fetchHolders = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/gecko/holders/${network}/${tokenAddress}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setHolders(json?.data || []);
    } catch {
      setError("Could not load holder data.");
    } finally { setLoading(false); }
  }, [network, tokenAddress]);

  useEffect(() => {
    if (tab === "txns") fetchTxns();
    else if (tab === "traders") fetchTraders();
    else if (tab === "holders") fetchHolders();
  }, [tab, fetchTxns, fetchTraders, fetchHolders]);

  const TABS: { id: Tab; label: string }[] = [
    { id: "txns", label: "Txns" },
    { id: "traders", label: "Top Traders" },
    { id: "holders", label: "Holders" },
    { id: "bubbles", label: "🫧 Bubblemaps" },
  ];

  return (
    <div style={{ backgroundColor: "#1C1C22" }} className="rounded-xl overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-gray-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-semibold transition-colors flex-1 sm:flex-none whitespace-nowrap ${
              tab === t.id
                ? "text-white border-b-2 border-green-500"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {t.label}
          </button>
        ))}
        {tab !== "bubbles" && (
          <button
            onClick={() => { if (tab === "txns") fetchTxns(); else if (tab === "traders") fetchTraders(); else fetchHolders(); }}
            className="ml-auto px-4 text-gray-500 hover:text-white transition-colors"
            title="Refresh"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        )}
      </div>

      {/* ── TRANSACTIONS ─────────────────────────────────────────── */}
      {tab === "txns" && (
        <div className="overflow-x-auto">
          {loading && <LoadingBar />}
          {error && <ErrorMsg msg={error} />}
          {!loading && !error && (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  {["DATE", "TYPE", "USD", baseSymbol, quoteSymbol, "PRICE", "MAKER", "TXN"].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left font-semibold tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {txns.map((tx: any) => {
                  const a = tx.attributes;
                  const isBuy = a.kind === "buy";
                  return (
                    <tr key={tx.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                      <td className="px-3 py-2.5 text-gray-400 whitespace-nowrap">{timeAgo(a.block_timestamp)}</td>
                      <td className={`px-3 py-2.5 font-bold ${isBuy ? "text-green-400" : "text-red-400"}`}>
                        {isBuy ? "Buy" : "Sell"}
                      </td>
                      <td className="px-3 py-2.5 text-white">{fmt(a.volume_in_usd, "$")}</td>
                      <td className="px-3 py-2.5 text-gray-300">{fmt(isBuy ? a.to_token_amount : a.from_token_amount)}</td>
                      <td className="px-3 py-2.5 text-gray-300">{fmt(isBuy ? a.from_token_amount : a.to_token_amount)}</td>
                      <td className="px-3 py-2.5 text-gray-300">${Number(a.price_to_in_usd || a.price_from_in_usd || 0).toFixed(6)}</td>
                      <td className="px-3 py-2.5">
                        <a href={walletLink(chainId, a.tx_from_address)} target="_blank" rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 font-mono">
                          {shortAddr(a.tx_from_address)}
                        </a>
                      </td>
                      <td className="px-3 py-2.5">
                        <a href={txLink(chainId, a.tx_hash)} target="_blank" rel="noopener noreferrer"
                          className="text-gray-500 hover:text-white">
                          <BiLinkExternal className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
                {txns.length === 0 && !loading && (
                  <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-600">No transactions found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── TOP TRADERS ──────────────────────────────────────────── */}
      {tab === "traders" && (
        <div className="overflow-x-auto">
          {loading && <LoadingBar />}
          {error && <ErrorMsg msg={error} />}
          {!loading && !error && (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  {["#", "WALLET", "BUY VOL", "SELL VOL", "BUYS", "SELLS", "REALIZED PNL", "TOTAL PNL"].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left font-semibold tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {traders.map((tr: any, i: number) => {
                  const a = tr.attributes;
                  const pnl = Number(a.total_pnl_usd || 0);
                  return (
                    <tr key={tr.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                      <td className="px-3 py-2.5 text-gray-600">{i + 1}</td>
                      <td className="px-3 py-2.5">
                        <a href={walletLink(chainId, a.address)} target="_blank" rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 font-mono">
                          {shortAddr(a.address)}
                        </a>
                      </td>
                      <td className="px-3 py-2.5 text-green-400">{fmt(a.buy_volume_usd, "$")}</td>
                      <td className="px-3 py-2.5 text-red-400">{fmt(a.sell_volume_usd, "$")}</td>
                      <td className="px-3 py-2.5 text-green-400">{a.buy_count ?? "—"}</td>
                      <td className="px-3 py-2.5 text-red-400">{a.sell_count ?? "—"}</td>
                      <td className="px-3 py-2.5 text-gray-300">{fmt(a.realized_pnl_usd, "$")}</td>
                      <td className={`px-3 py-2.5 font-semibold ${pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                        {pnl >= 0 ? "+" : ""}{fmt(pnl, "$")}
                      </td>
                    </tr>
                  );
                })}
                {traders.length === 0 && !loading && (
                  <tr><td colSpan={8} className="px-3 py-8 text-center text-gray-600">No trader data found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── HOLDERS ──────────────────────────────────────────────── */}
      {tab === "holders" && (
        <div className="overflow-x-auto">
          {loading && <LoadingBar />}
          {error && <ErrorMsg msg={error} />}
          {!loading && !error && (
            <>
              <div className="px-4 py-3 border-b border-gray-800 flex items-center gap-2">
                <span className="text-xs text-gray-500">Top pools holding this token — powered by</span>
                <a href="https://www.geckoterminal.com" target="_blank" rel="noopener noreferrer"
                  className="text-xs text-green-400 hover:text-green-300 font-semibold">GeckoTerminal ↗</a>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-500 border-b border-gray-800">
                    {["#", "POOL", "DEX", "PRICE USD", "LIQUIDITY", "24H VOL", "24H CHG"].map((h) => (
                      <th key={h} className="px-3 py-2.5 text-left font-semibold tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {holders.map((pool: any, i: number) => {
                    const a = pool.attributes;
                    const chg = Number(a.price_change_percentage?.h24 || 0);
                    return (
                      <tr key={pool.id} className="border-b border-gray-800/50 hover:bg-white/[0.02] transition-colors">
                        <td className="px-3 py-2.5 text-gray-600">{i + 1}</td>
                        <td className="px-3 py-2.5 text-white font-semibold">{a.name || shortAddr(a.address)}</td>
                        <td className="px-3 py-2.5 text-gray-400">{pool.relationships?.dex?.data?.id || "—"}</td>
                        <td className="px-3 py-2.5 text-white">${Number(a.base_token_price_usd || 0).toFixed(6)}</td>
                        <td className="px-3 py-2.5 text-gray-300">{fmt(a.reserve_in_usd, "$")}</td>
                        <td className="px-3 py-2.5 text-gray-300">{fmt(a.volume_usd?.h24, "$")}</td>
                        <td className={`px-3 py-2.5 font-semibold ${chg >= 0 ? "text-green-400" : "text-red-400"}`}>
                          {chg >= 0 ? "+" : ""}{chg.toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                  {holders.length === 0 && !loading && (
                    <tr><td colSpan={7} className="px-3 py-8 text-center text-gray-600">No holder data found</td></tr>
                  )}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}

      {/* ── BUBBLEMAPS ───────────────────────────────────────────── */}
      {tab === "bubbles" && (
        <div>
          <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Wallet concentration map powered by</span>
              <a href="https://app.bubblemaps.io" target="_blank" rel="noopener noreferrer"
                className="text-xs text-purple-400 hover:text-purple-300 font-semibold">BubbleMaps ↗</a>
            </div>
            <a
              href={`https://app.bubblemaps.io/${bubbleNetwork}/token/${tokenAddress}`}
              target="_blank" rel="noopener noreferrer"
              className="text-xs text-gray-500 hover:text-white flex items-center gap-1 transition-colors"
            >
              Open full <BiLinkExternal className="w-3 h-3" />
            </a>
          </div>
          <iframe
            src={`https://app.bubblemaps.io/${bubbleNetwork}/token/${tokenAddress}`}
            style={{ width: "100%", height: "520px", border: "none", background: "#0d0d0d" }}
            title="BubbleMaps"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        </div>
      )}
    </div>
  );
}

function LoadingBar() {
  return (
    <div className="px-4 py-8 flex items-center justify-center gap-3 text-gray-500 text-sm">
      <FiRefreshCw className="w-4 h-4 animate-spin" /> Loading…
    </div>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return <p className="px-4 py-8 text-center text-red-400 text-sm">{msg}</p>;
}
