import { NextRequest, NextResponse } from "next/server";

// Supported networks endpoint
export async function GET(req: NextRequest) {
  try {
    const supportedNetworks = {
      networks: [
        {
          id: "ethereum",
          name: "Ethereum",
          symbol: "ETH",
          chainId: 1,
          rpcUrls: ["https://mainnet.infura.io/v3/"],
          blockExplorerUrls: ["https://etherscan.io"],
          nativeCurrency: {
            name: "Ethereum",
            symbol: "ETH",
            decimals: 18
          },
          coingeckoPlatform: "ethereum",
          supported: true
        },
        {
          id: "bsc",
          name: "BNB Chain",
          symbol: "BNB", 
          chainId: 56,
          rpcUrls: ["https://bsc-dataseed1.binance.org/"],
          blockExplorerUrls: ["https://bscscan.com"],
          nativeCurrency: {
            name: "BNB",
            symbol: "BNB",
            decimals: 18
          },
          coingeckoPlatform: "binance-smart-chain",
          supported: true
        },
        {
          id: "solana",
          name: "Solana",
          symbol: "SOL",
          chainId: "solana-mainnet",
          rpcUrls: ["https://api.mainnet-beta.solana.com"],
          blockExplorerUrls: ["https://explorer.solana.com"],
          nativeCurrency: {
            name: "Solana",
            symbol: "SOL", 
            decimals: 9
          },
          coingeckoPlatform: "solana",
          supported: true
        }
      ],
      totalNetworks: 3,
      activeNetworks: 3,
      lastUpdated: Date.now()
    };

    return NextResponse.json({
      success: true,
      data: supportedNetworks,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error("❌ Networks API error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch supported networks",
        message: error.message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}