import { NextResponse } from "next/server";
import { getProcessedTransactionCount } from "@/app/services/boostValidationService";
import { solanaService } from "@/app/services/solanaService";
import { IS_DEVNET } from "@/app/utils/networkConfig";

/**
 * GET /api/trending/status
 * 
 * Returns the current status of the boost validation system
 * Useful for monitoring and debugging
 */
export async function GET() {
  try {
    const status = {
      service: "Boost Validation",
      status: "operational",
      timestamp: new Date().toISOString(),
      network: IS_DEVNET ? "devnet" : "mainnet",
      solana_service: {
        configured: solanaService.isConfigured(),
        admin_wallet: solanaService.isConfigured() 
          ? solanaService.getAdminWalletAddress().substring(0, 10) + "..."
          : "NOT CONFIGURED",
      },
      cache: {
        processed_transactions: getProcessedTransactionCount(),
      },
      validation_steps: [
        "1. Duplicate Check - Prevents double-spending",
        "2. Blockchain Validation - Verifies Solana transaction",
        "3. Price Validation - Confirms payment matches duration",
        "4. Token Data Fetch - Gets pair info from DexScreener/PumpFun/CoinGecko",
        "5. Database Submission - Creates boost and audit record",
      ],
    };

    return NextResponse.json(status, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { 
        service: "Boost Validation",
        status: "error",
        error: error.message 
      },
      { status: 500 }
    );
  }
}
