import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// Portfolio transactions endpoint
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const walletAddress = searchParams.get("wallet_address");
  const limit = parseInt(searchParams.get("limit") || "50");
  const chains = searchParams.get("chains")?.split(",") || ["ethereum", "bsc", "solana"];
  const page = parseInt(searchParams.get("page") || "1");

  if (!walletAddress) {
    return NextResponse.json(
      { error: "wallet_address is required" },
      { status: 400 }
    );
  }

  try {
    console.log(`🔍 Fetching transaction history for wallet: ${walletAddress}`);

    const transactions = [];
    
    // Generate mock transaction data for demonstration
    // In a real implementation, you would call blockchain explorers or your backend
    const transactionTypes = ['send', 'receive', 'swap', 'contract_interaction'];
    const statuses = ['confirmed', 'pending', 'failed'];
    const networks = chains;

    for (let i = 0; i < Math.min(limit, 20); i++) {
      const network = networks[Math.floor(Math.random() * networks.length)];
      const type = transactionTypes[Math.floor(Math.random() * transactionTypes.length)];
      const status = i === 0 ? 'pending' : 'confirmed'; // Make first one pending for demo
      
      const hash = network === 'solana' 
        ? `${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}` 
        : `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`;

      const timestamp = Date.now() / 1000 - (i * 3600); // Spread over hours
      const amount = (Math.random() * 1000).toFixed(6);
      const price = network === 'ethereum' ? 2500 : network === 'bsc' ? 300 : 100;
      const symbol = network === 'ethereum' ? 'ETH' : network === 'bsc' ? 'BNB' : 'SOL';

      transactions.push({
        hash,
        type,
        status,
        timestamp,
        network,
        from_address: network === 'solana' 
          ? `${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`
          : `0x${Math.random().toString(16).substring(2, 42)}`,
        to_address: walletAddress,
        amount,
        amount_usd: (parseFloat(amount) * price).toFixed(2),
        symbol,
        gas_used: network === 'solana' ? "5000" : (20000 + Math.floor(Math.random() * 50000)).toString(),
        gas_fee: network === 'solana' ? "0.000005" : (0.001 + Math.random() * 0.01).toFixed(6),
        gas_price: network === 'solana' ? null : (10 + Math.random() * 20).toFixed(0),
        block_number: Math.floor(Math.random() * 1000000) + 18000000,
        confirmations: status === 'confirmed' ? Math.floor(Math.random() * 1000) + 10 : 0
      });
    }

    // Sort by timestamp (newest first)
    transactions.sort((a, b) => b.timestamp - a.timestamp);

    console.log(`✅ Generated ${transactions.length} mock transactions`);

    return NextResponse.json({
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total: transactions.length,
        has_more: transactions.length >= limit
      },
      chains: chains,
      wallet_address: walletAddress,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error("❌ Portfolio transactions API error:", error);
    
    return NextResponse.json(
      {
        error: "Failed to fetch transaction history",
        message: error.message,
        timestamp: Date.now()
      },
      { status: 500 }
    );
  }
}