import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";
import { boostValidationService } from "@/app/services/boostValidationService";
import { BoostPaymentRequest } from "@/app/interface/BoostPayment.interface";

// GET - Fetch trending/boosted tickers
export async function GET(req: Request) {
  try {
    console.log("🔥 Fetching trending tickers from backend:", getServerApiUrl("trending"));
    
    const { data } = await axios.get(getServerApiUrl("trending"), {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    console.log("✅ Received trending tickers:", data?.data?.length || 0);
    
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error(
      "API Error:",
      error?.response?.data || error?.message || error
    );

    return NextResponse.json(
      { error: error?.response?.data || error?.message || "Error fetching trending" },
      { status: error?.response?.status || 500 }
    );
  }
}

/**
 * POST - Create trending/boost ticker
 * 
 * Flow:
 * ┌─────────────────────────────────────────────────────────┐
 * │  1. DUPLICATE CHECK                                     │
 * │     - Checks if txhash already exists in boost_audit    │
 * │     - Prevents double-spending the same transaction     │
 * └─────────────────────────────────────────────────────────┘
 *          │
 *          ▼
 * ┌─────────────────────────────────────────────────────────┐
 * │  2. BLOCKCHAIN VALIDATION (SolanaService)               │
 * │     - Fetches transaction from Solana network           │
 * │     - Validates sender wallet matches                   │
 * │     - Validates recipient is admin wallet               │
 * │     - Validates amount matches expected payment         │
 * └─────────────────────────────────────────────────────────┘
 *          │
 *          ▼
 * ┌─────────────────────────────────────────────────────────┐
 * │  3. PRICE VALIDATION                                    │
 * │     - Verifies payment amount matches duration price    │
 * │     - Calculates boost_end_timestamp server-side        │
 * └─────────────────────────────────────────────────────────┘
 *          │
 *          ▼
 * ┌─────────────────────────────────────────────────────────┐
 * │  4. FETCH TOKEN DATA                                    │
 * │     - Gets pair data from DexScreener API               │
 * │     - Falls back to PumpFun or CoinGecko if needed      │
 * └─────────────────────────────────────────────────────────┘
 *          │
 *          ▼
 * ┌─────────────────────────────────────────────────────────┐
 * │  5. DATABASE TRANSACTION (Backend)                      │
 * │     - Upserts ticker with boost_end_timestamp           │
 * │     - Creates BoostAudit record (payment audit trail)   │
 * │     - Supports affiliate tracking via affiliate_uuid    │
 * └─────────────────────────────────────────────────────────┘
 */
export async function POST(req: Request) {
  try {
    // Step 0: Validate authorization
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.error("❌ Missing or invalid authorization token");
      return NextResponse.json(
        { error: "Unauthorized: Missing or invalid token" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    console.log("✓ Auth token present:", token.substring(0, 10) + "...");
    
    const boostData: BoostPaymentRequest = await req.json();

    // Validate required fields
    if (!boostData || !boostData.txhash || !boostData.wallet_address) {
      console.error("❌ Missing boost data in request body");
      return NextResponse.json(
        { error: "Missing required parameters: txhash and wallet_address are required" },
        { status: 400 }
      );
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🚀 BOOST PAYMENT REQUEST RECEIVED");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    // Run validation pipeline
    const validationContext = await boostValidationService.validateBoostPayment(boostData);

    // Check if validation passed
    if (!validationContext.validationResult.isValid) {
      console.error("❌ Validation failed:", validationContext.validationResult.error);
      return NextResponse.json(
        { 
          error: validationContext.validationResult.error || "Validation failed",
          details: validationContext.validationResult.details,
        },
        { status: 400 }
      );
    }

    // Prepare data for backend - only send fields the backend expects
    // Keep enriched data separate for our response
    const backendBoostData = {
      chain_id: boostData.chain_id,
      pair_address: boostData.pair_address,
      wallet_address: boostData.wallet_address,
      amount: boostData.amount,
      currency: boostData.currency,
      txhash: boostData.txhash,
      // Use server-calculated boost end timestamp
      boost_end_timestamp: validationContext.calculatedBoostEnd || boostData.boost_end_timestamp,
      // Include affiliate (required by backend, use null if not provided)
      affiliate_uuid: boostData.affiliate_uuid || null,
    };

    console.log("📤 Forwarding validated boost to backend:", {
      url: getServerApiUrl("trending"),
      chain_id: backendBoostData.chain_id,
      pair_address: backendBoostData.pair_address?.substring(0, 10) + "...",
      amount: backendBoostData.amount,
      currency: backendBoostData.currency,
      boost_end_timestamp: backendBoostData.boost_end_timestamp,
    });
    
    console.log("🔍 Full backend payload:", JSON.stringify(backendBoostData, null, 2));

    // Forward to backend with only expected fields
    const { data } = await axios.post(
      getServerApiUrl("trending"),
      backendBoostData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("✅ Boost created successfully");

    return NextResponse.json({
      success: true,
      message: "Boost created successfully",
      data: data,
      validation: {
        steps_completed: validationContext.validationResult.details,
        boost_hours: validationContext.boostHours,
        boost_end_timestamp: validationContext.calculatedBoostEnd,
      },
    }, { status: 200 });

  } catch (error: any) {
    console.error("❌ API Error Details:");
    console.error("  Message:", error?.message);
    console.error("  Status:", error?.response?.status);
    console.error("  Response:", error?.response?.data);
    console.error("  URL:", error?.config?.url);

    // Determine if this is a validation error or backend error
    const isBackendError = error?.response?.status !== undefined;
    const errorMessage = error?.response?.data?.message || 
                        error?.response?.data?.error || 
                        error?.message || 
                        "Error creating boost";
    const statusCode = error?.response?.status || 500;

    return NextResponse.json(
      { 
        error: errorMessage,
        details: error?.response?.data,
        backendUrl: isBackendError ? getServerApiUrl("trending") : undefined,
        validationError: !isBackendError,
      },
      { status: statusCode }
    );
  }
}
