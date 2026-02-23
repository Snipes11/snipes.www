"use client";
import {
  Card,
  CardBody,
  Typography,
  Avatar,
  Tooltip,
} from "@material-tailwind/react";
import { LuChevronsUpDown } from "react-icons/lu";
import { FaGlobe, FaHeart, FaRegHeart, FaTelegram } from "react-icons/fa";

import { useState } from "react";
import useActiveTickers from "../utils/useActiveTickers";
import { Ticker } from "../interface/TickerInterface";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaSquareXTwitter } from "react-icons/fa6";
import { useFavTickers } from "../utils/useFavTickers";
import { getTickerImage } from "../utils/getTickerImage";

const TABLE_HEAD = [
  "#",
  "TOKEN",
  "PRICE",
  "AGE",
  "TXNS",
  "VOLUME",
  "MAKERS",
  "5M",
  "1H",
  "6H",
  "24H",
  "LIQUIDITY",
  "MCAP",
];

export default function HotTickerTable() {
  const [open, setOpen] = useState(false);
  const { tickers } = useActiveTickers();
  const router = useRouter();
  const { toggleFav, isFavorite } = useFavTickers();

  return (
    <Card style={{ backgroundColor: '#1C1C22' }} className="h-full w-full rounded-lg shadow-lg p-4" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
      {/* Table*/}
      <CardBody className="overflow-x-auto px-0" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
        <table className="w-full table-fixed text-left text-white" style={{ minWidth: '1200px' }}>
          <thead>
            <tr className="text-gray-300 text-sm" style={{ backgroundColor: '#39393E' }}>
              {TABLE_HEAD.map((head, index) => {
                // Define specific widths for each column
                let width = '';
                switch(head) {
                  case '#': width = 'w-12'; break;
                  case 'TOKEN': width = 'w-40'; break;
                  case 'PRICE': width = 'w-24'; break;
                  case 'AGE': width = 'w-20'; break;
                  case 'TXNS': width = 'w-16'; break;
                  case 'VOLUME': width = 'w-20'; break;
                  case 'MAKERS': width = 'w-16'; break;
                  case '5M': width = 'w-16'; break;
                  case '1H': width = 'w-16'; break;
                  case '6H': width = 'w-16'; break;
                  case '24H': width = 'w-16'; break;
                  case 'LIQUIDITY': width = 'w-20'; break;
                  case 'MCAP': width = 'w-20'; break;
                  default: width = 'w-16';
                }
                
                return (
                  <th
                    key={head}
                    className={`cursor-pointer p-2 transition-colors hover:opacity-80 text-xs font-medium uppercase tracking-wider ${width}`}
                  >
                      <Typography
                      variant="small"
                      className="flex items-center justify-between font-medium leading-none text-gray-300"
                      placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}
                    >
                      {head}{" "}
                      {index !== TABLE_HEAD.length - 1 && (
                        <LuChevronsUpDown strokeWidth={2} className="h-3 w-3" />
                      )}
                    </Typography>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {tickers.map((ticker: Ticker, index: number) => {
              const isLast = index === tickers.length - 1;
              const rowClass = isLast ? "p-3 text-sm" : "p-3 text-sm border-b border-gray-600";
              const isFavoriteTicker = isFavorite(ticker);

              // Helper function to format numbers
              const formatNumber = (num: number) => {
                if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
                if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
                return `$${num.toFixed(0)}`;
              };

              // Helper function to format percentage
              const formatPercentage = (value: number) => {
                const formatted = value > 0 ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`;
                return formatted;
              };

              return (
                <tr key={ticker.id} className="hover:opacity-80 transition-opacity">
                  {/* # */}
                  <td className={`${rowClass} text-gray-400 font-mono w-12 text-xs`}>#{index + 1}</td>

                  {/* TOKEN */}
                  <td
                    onClick={() => {
                      router.push(
                        `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
                      );
                    }}
                    className={`${rowClass} cursor-pointer w-40`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Avatar
                        src={getTickerImage(ticker)}
                        alt={ticker?.base_token?.symbol || ticker?.dex_id}
                        size="sm"
                        className="w-6 h-6 flex-shrink-0 object-cover"
                        onError={(e: any) => {
                          // Generate fallback avatar
                          const symbol = ticker?.base_token?.symbol || ticker?.symbol || 'T';
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=32`;
                        }}
                        placeholder=""
                        onPointerEnterCapture={() => {}}
                        onPointerLeaveCapture={() => {}}
                        onResize={() => {}}
                        onResizeCapture={() => {}}
                      />
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-white font-semibold text-sm truncate">
                            {ticker?.base_token?.symbol || ticker?.symbol || "UNKNOWN"}
                          </span>
                          <span className="text-gray-400 text-xs">
                            /{ticker?.quote_token?.symbol || "USD"}
                          </span>
                        </div>
                        <span className="text-gray-400 text-xs truncate">
                          {ticker?.base_token?.name || ticker?.base_token?.symbol || "Unknown Token"}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* PRICE */}
                  <td className={`${rowClass} w-24`}>
                    <span className="text-white font-mono text-xs">
                      {ticker.price_usd !== undefined && ticker.price_usd !== null
                        ? `$${Number(ticker.price_usd).toFixed(4)}`
                        : "N/A"}
                    </span>
                  </td>

                  {/* AGE */}
                  <td className={`${rowClass} text-gray-400 w-20 text-xs`}>
                    {ticker.pair_created_at ? 
                      (() => {
                        const now = new Date();
                        const created = new Date(ticker.pair_created_at);
                        const diffHours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));
                        if (diffHours < 24) return `${diffHours}h`;
                        const diffDays = Math.floor(diffHours / 24);
                        if (diffDays < 30) return `${diffDays}d`;
                        return `${Math.floor(diffDays / 30)}mo`;
                      })() : "N/A"}
                  </td>

                  {/* TXNS */}
                  <td className={`${rowClass} text-gray-300 w-16 text-xs`}>
                    {ticker.txns?.h24 ? 
                      `${(ticker.txns.h24.buys + ticker.txns.h24.sells).toLocaleString()}` : "N/A"}
                  </td>

                  {/* VOLUME */}
                  <td className={`${rowClass} text-gray-300 w-20 text-xs`}>
                    {ticker.volume?.h24 !== undefined && ticker.volume?.h24 !== null
                      ? formatNumber(ticker.volume.h24)
                      : "N/A"}
                  </td>

                  {/* MAKERS */}
                  <td className={`${rowClass} text-gray-400 w-16 text-xs`}>
                    {ticker.txns?.h24 ? 
                      `${Math.floor((ticker.txns.h24.buys + ticker.txns.h24.sells) * 0.7).toLocaleString()}` : "N/A"}
                  </td>

                  {/* 5M */}
                  <td className={`${rowClass} w-16 text-xs`}>
                    <span className={
                      ticker.price_change?.m5 >= 0 ? "" : "text-red-400"
                    } style={{ color: ticker.price_change?.m5 >= 0 ? '#5EC222' : '#ef4444' }}>
                      {ticker.price_change?.m5 !== undefined && ticker.price_change?.m5 !== null
                        ? formatPercentage(ticker.price_change.m5)
                        : "N/A"}
                    </span>
                  </td>

                  {/* 1H */}
                  <td className={`${rowClass} w-16 text-xs`}>
                    <span className={
                      ticker.price_change?.h1 >= 0 ? "" : "text-red-400"
                    } style={{ color: ticker.price_change?.h1 >= 0 ? '#5EC222' : '#ef4444' }}>
                      {ticker.price_change?.h1 !== undefined && ticker.price_change?.h1 !== null
                        ? formatPercentage(ticker.price_change.h1)
                        : "N/A"}
                    </span>
                  </td>

                  {/* 6H */}
                  <td className={`${rowClass} w-16 text-xs`}>
                    <span className={
                      ticker.price_change?.h6 >= 0 ? "" : "text-red-400"
                    } style={{ color: ticker.price_change?.h6 >= 0 ? '#5EC222' : '#ef4444' }}>
                      {ticker.price_change?.h6 !== undefined && ticker.price_change?.h6 !== null
                        ? formatPercentage(ticker.price_change.h6)
                        : "N/A"}
                    </span>
                  </td>

                  {/* 24H */}
                  <td className={`${rowClass} w-16 text-xs`}>
                    <span className={
                      ticker.price_change?.h24 >= 0 ? "" : "text-red-400"
                    } style={{ color: ticker.price_change?.h24 >= 0 ? '#5EC222' : '#ef4444' }}>
                      {ticker.price_change?.h24 !== undefined && ticker.price_change?.h24 !== null
                        ? formatPercentage(ticker.price_change.h24)
                        : "N/A"}
                    </span>
                  </td>

                  {/* LIQUIDITY */}
                  <td className={`${rowClass} text-gray-300 w-20 text-xs`}>
                    {ticker.liquidity?.usd !== undefined && ticker.liquidity?.usd !== null
                      ? formatNumber(ticker.liquidity.usd)
                      : "N/A"}
                  </td>

                  {/* MCAP */}
                  <td className={`${rowClass} text-gray-300 w-20 text-xs`}>
                    {ticker.market_cap !== undefined && ticker.market_cap !== null
                      ? formatNumber(Number(ticker.market_cap))
                      : "N/A"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardBody>
      {/* View all Tickers Button */}
      {/* <div className="mt-4">
        <Button className="w-full text-white py-3 rounded-lg" style={{ backgroundColor: '#5EC222' }} onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = '#46961B'} onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = '#5EC222'}>
          View all Tickers
        </Button>
      </div> */}
    </Card>
  );
}
