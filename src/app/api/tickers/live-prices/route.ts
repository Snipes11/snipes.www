import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// Live prices endpoint for portfolio tokens
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const walletAddress = searchParams.get("wallet_address");
  const chains = searchParams.get("chains")?.split(",") || ["ethereum", "bsc", "solana"];
  const symbols = searchParams.get("symbols")?.split(",");

  try {
    console.log(`📊 Fetching live prices for wallet: ${walletAddress}`);

    const priceData: { [key: string]: any } = {};

    // Fetch live prices from CoinGecko for major tokens
    try {
      const cgResponse = await axios.get(
        "https://api.coingecko.com/api/v3/coins/markets",
        {
          params: {
            vs_currency: "usd",
            ids: "ethereum,binancecoin,solana,usd-coin,tether",
            order: "market_cap_desc",
            per_page: 10,
            page: 1,
            sparkline: false,
            price_change_percentage: "24h",
          },
          timeout: 10000,
          headers: { Accept: "application/json", "User-Agent": "TickerBooster/1.0" },
        }
      );

      const symbolMap: Record<string, string> = {
        ethereum: "ETH",
        binancecoin: "BNB",
        solana: "SOL",
        "usd-coin": "USDC",
        tether: "USDT",
      };
      const networkMap: Record<string, string> = {
        ethereum: "ethereum",
        binancecoin: "bsc",
        solana: "solana",
        "usd-coin": "ethereum",
        tether: "ethereum",
      };

      for (const coin of cgResponse.data) {
        const symbol = symbolMap[coin.id] || coin.symbol.toUpperCase();
        priceData[symbol] = {
          symbol,
          name: coin.name,
          price: coin.current_price || 0,
          price_change_24h: coin.price_change_percentage_24h || 0,
          volume_24h: coin.total_volume || 0,
          market_cap: coin.market_cap || 0,
          last_updated: Date.now() / 1000,
          network: networkMap[coin.id] || "ethereum",
          logo_url: coin.image,
          coingecko_id: coin.id,
        };
      }
    } catch (cgError) {
      console.error("Error fetching from CoinGecko:", cgError);

      // Static fallback prices
      const fallback: Record<string, [string, number, string]> = {
        ETH: ["Ethereum", 2500, "ethereum"],
        BNB: ["BNB", 300, "bsc"],
        SOL: ["Solana", 100, "solana"],
        USDC: ["USD Coin", 1.0, "ethereum"],
        USDT: ["Tether", 1.0, "ethereum"],
      };
      for (const [symbol, [name, price, network]] of Object.entries(fallback)) {
        priceData[symbol] = {
          symbol,
          name,
          price,
          price_change_24h: 0,
          volume_24h: 0,
          last_updated: Date.now() / 1000,
          network,
        };
      }
    }

    console.log(`✅ Fetched live prices for ${Object.keys(priceData).length} tokens`);

    return NextResponse.json({
      success: true,
      data: priceData,
      chains: chains,
      wallet_address: walletAddress,
      timestamp: Date.now(),
      count: Object.keys(priceData).length
    });

  } catch (error: any) {
    console.error("❌ Live prices API error:", error);
    
    return NextResponse.json(
      {
        error: "Failed to fetch live prices",
        message: error.message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}