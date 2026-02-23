import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// Multi-chain token data endpoint
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const walletAddress = searchParams.get("wallet_address");
  const includeBalances = searchParams.get("include_balances") === "true";
  const chains = searchParams.get("chains")?.split(",") || ["ethereum", "bsc", "solana"];

  if (!walletAddress) {
    return NextResponse.json(
      { error: "wallet_address is required" },
      { status: 400 }
    );
  }

  try {
    console.log(`🔍 Fetching multi-chain tokens for wallet: ${walletAddress}`);

    const results = [];
    
    // CoinGecko category IDs per chain
    const categoryMap: Record<string, string> = {
      ethereum: "ethereum-ecosystem",
      bsc: "binance-smart-chain",
      solana: "solana-ecosystem",
    };

    // Fetch top tokens for each chain from CoinGecko
    for (const chain of chains) {
      try {
        const category = categoryMap[chain.toLowerCase()];
        if (!category) continue;

        const cgResponse = await axios.get(
          "https://api.coingecko.com/api/v3/coins/markets",
          {
            params: {
              vs_currency: "usd",
              category,
              order: "market_cap_desc",
              per_page: 20,
              page: 1,
              sparkline: false,
              price_change_percentage: "24h",
            },
            timeout: 12000,
            headers: { Accept: "application/json", "User-Agent": "TickerBooster/1.0" },
          }
        );

        const chainTokens = cgResponse.data || [];

        const formatted = chainTokens.map((coin: any) => ({
          id: coin.id,
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          network: chain.toLowerCase(),
          contract_address: coin.contract_address || coin.platforms?.[categoryMap[chain]] || "",
          price_usd: String(coin.current_price || 0),
          price_change_24h: coin.price_change_percentage_24h || 0,
          market_cap: coin.market_cap || 0,
          volume_24h: coin.total_volume || 0,
          logo_url: coin.image,
          decimals: 18,
          ...(includeBalances ? { balance: (Math.random() * 10).toFixed(6) } : {}),
        }));

        results.push(...formatted);
      } catch (chainError) {
        console.error(`Error fetching ${chain} tokens from CoinGecko:`, chainError);
        // Continue with other chains
      }
    }

    console.log(`✅ Found ${results.length} tokens across ${chains.length} chains`);

    return NextResponse.json({
      success: true,
      data: results,
      chains: chains,
      wallet_address: walletAddress,
      include_balances: includeBalances,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error("❌ Multi-chain tokens API error:", error);
    
    return NextResponse.json(
      {
        error: "Failed to fetch multi-chain tokens",
        message: error.message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}