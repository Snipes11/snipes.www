import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";
import { boostValidationService } from "@/app/services/boostValidationService";
import { BoostPaymentRequest } from "@/app/interface/BoostPayment.interface";
import TrendingScoreService from "@/app/services/trendingScoreService";
import FraudPreventionService from "@/app/services/fraudPreventionService";
import { Ticker } from "@/app/interface/TickerInterface";

// GET - Fetch trending/boosted tickers with comprehensive scoring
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
    
    // Process tickers with trending scores
    let tickers = data?.data || data || [];
    
    if (!Array.isArray(tickers)) {
      tickers = [];
    }

    // Parse JSON string fields from backend (same as useActiveTickers)
    tickers = tickers.map((ticker: any) => {
      try {
        const processedTicker = {
          ...ticker,
          // Parse JSON strings to objects
          base_token: typeof ticker.base_token === 'string' ? JSON.parse(ticker.base_token) : ticker.base_token,
          quote_token: typeof ticker.quote_token === 'string' ? JSON.parse(ticker.quote_token) : ticker.quote_token,
          info: typeof ticker.info === 'string' ? JSON.parse(ticker.info) : ticker.info,
          txns: typeof ticker.txns === 'string' ? JSON.parse(ticker.txns) : ticker.txns,
          volume: typeof ticker.volume === 'string' ? JSON.parse(ticker.volume) : ticker.volume,
          price_change: typeof ticker.price_change === 'string' ? JSON.parse(ticker.price_change) : ticker.price_change,
          liquidity: typeof ticker.liquidity === 'string' ? JSON.parse(ticker.liquidity) : ticker.liquidity,
        };

        // Add boost status
        processedTicker.is_boosted = processedTicker.boost_end_timestamp ? 
          new Date(processedTicker.boost_end_timestamp).getTime() > Date.now() : false;

        return processedTicker;
      } catch (e) {
        console.error('Error parsing trending ticker data:', e);
        return ticker; // Return original if parsing fails
      }
    });

    // TODO: Fetch engagement data from analytics service
    // For now, simulate some engagement data
    const engagementData: Record<string, number> = {};
    tickers.forEach((ticker: Ticker) => {
      // Simulate engagement based on volume and transactions
      const volume24h = ticker.volume?.h24 || 0;
      const txns24h = (ticker.txns?.h24?.buys || 0) + (ticker.txns?.h24?.sells || 0);
      engagementData[ticker.pair_address] = Math.floor((volume24h / 1000) + (txns24h * 2));
    });

    // Calculate trending scores and fraud risk for all tickers
    const tickersWithScoring = await Promise.all(
      tickers.map(async (ticker: Ticker) => {
        const trendingScore = TrendingScoreService.calculateTrendingScore(
          ticker,
          engagementData[ticker.pair_address] || 0
        );
        
        const trendingCategory = TrendingScoreService.getTrendingCategory(trendingScore.overall);
        
        // Assess fraud risk
        let riskScore;
        let riskAssessment;
        try {
          riskScore = await FraudPreventionService.assessTokenRisk(ticker);
          riskAssessment = FraudPreventionService.shouldBlockFromTrending(riskScore);
        } catch (error) {
          console.error(`Risk assessment failed for ${ticker.base_token?.symbol}:`, error);
          // Default to medium risk if assessment fails
          riskScore = {
            overall: 40,
            contractRisk: 20,
            liquidityRisk: 20,
            distributionRisk: 20,
            behaviorRisk: 20,
            socialRisk: 20,
            flags: [{
              type: 'MEDIUM' as const,
              category: 'System',
              message: 'Unable to complete risk assessment',
              impact: 40
            }]
          };
          riskAssessment = {
            blocked: false,
            reason: 'Risk assessment unavailable',
            warningLevel: 'MEDIUM' as const
          };
        }

        return {
          ...ticker,
          trendingScore,
          trendingCategory,
          riskScore,
          riskAssessment,
          engagement: engagementData[ticker.pair_address] || 0,
          estimated_traders: Math.max(1, Math.round(
            ((ticker.txns?.h24?.buys || 0) + (ticker.txns?.h24?.sells || 0)) / 3
          )),
          isVerified: false, // TODO: Implement verification system
          reportCount: 0 // TODO: Implement reporting system
        };
      })
    );

    // Filter out blocked tokens and sort by trending score
    const safeTickers = tickersWithScoring.filter(ticker => 
      !ticker.riskAssessment?.blocked
    );
    
    const blockedTickers = tickersWithScoring.filter(ticker => 
      ticker.riskAssessment?.blocked
    );
    
    // Sort safe tickers by trending score (highest first)
    const sortedTickers = safeTickers.sort(
      (a, b) => (b.trendingScore?.overall || 0) - (a.trendingScore?.overall || 0)
    );

    console.log(`🔥 Processed ${tickersWithScoring.length} tickers with trending scores`);
    console.log(`🛡️ ${blockedTickers.length} tokens blocked for fraud risk`);
    console.log(`📊 ${sortedTickers.length} safe tickers available`);
    console.log(`🏆 Top ticker score: ${sortedTickers[0]?.trendingScore?.overall || 0}/100`);
    
    return NextResponse.json({ 
      ...data, 
      data: sortedTickers,
      meta: {
        total: sortedTickers.length,
        total_processed: tickersWithScoring.length,
        blocked_count: blockedTickers.length,
        with_scores: sortedTickers.filter(t => t.trendingScore?.overall > 0).length,
        boosted_count: sortedTickers.filter(t => t.is_boosted).length,
        high_risk_count: sortedTickers.filter(t => (t.riskScore?.overall || 0) >= 60).length,
        top_score: sortedTickers[0]?.trendingScore?.overall || 0
      },
      blocked_tickers: blockedTickers.map(t => ({
        symbol: t.base_token?.symbol,
        reason: t.riskAssessment?.reason,
        risk_score: t.riskScore?.overall
      }))
    }, { status: 200 });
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
