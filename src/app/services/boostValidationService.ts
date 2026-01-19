import { BoostPaymentRequest, BoostValidationResult, TokenData, BoostAuditRecord } from "../interface/BoostPayment.interface";
import { solanaService } from "./solanaService";
import { tokenDataService } from "./tokenDataService";
import { validateBoostPrice, extractHoursFromTimestamp, calculateBoostEndTimestamp } from "../config/boostPricing";
import { IS_DEVNET } from "../utils/networkConfig";

/**
 * Boost Validation Service
 * 
 * Orchestrates the complete boost payment validation flow:
 * 1. DUPLICATE CHECK - Checks if txhash already exists
 * 2. BLOCKCHAIN VALIDATION - Verifies transaction on Solana
 * 3. PRICE VALIDATION - Verifies payment matches duration price
 * 4. FETCH TOKEN DATA - Gets pair data from DexScreener/PumpFun/CoinGecko
 * 5. DATABASE TRANSACTION - Prepares data for backend submission
 */

// In-memory set to track processed transactions (for this server instance)
// In production, this should be backed by Redis or a database
const processedTransactions = new Set<string>();

export interface ValidationContext {
  boostRequest: BoostPaymentRequest;
  validationResult: BoostValidationResult;
  tokenData?: TokenData;
  auditRecord?: BoostAuditRecord;
  calculatedBoostEnd?: string;
  boostHours?: number;
}

/**
 * Main validation function that runs all checks
 */
export async function validateBoostPayment(
  request: BoostPaymentRequest
): Promise<ValidationContext> {
  const context: ValidationContext = {
    boostRequest: request,
    validationResult: {
      isValid: false,
      details: {
        duplicateCheck: { passed: false },
        blockchainValidation: { passed: false },
        priceValidation: { passed: false },
        tokenDataFetch: { passed: false },
      },
    },
  };

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🚀 BOOST PAYMENT VALIDATION STARTED");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Request:", {
    chain_id: request.chain_id,
    pair_address: request.pair_address?.substring(0, 20) + "...",
    amount: request.amount,
    currency: request.currency,
    txhash: request.txhash?.substring(0, 20) + "...",
  });

  try {
    // Step 1: DUPLICATE CHECK
    console.log("\n📋 Step 1: DUPLICATE CHECK");
    const duplicateResult = await checkDuplicate(request.txhash);
    context.validationResult.details!.duplicateCheck = duplicateResult;
    
    if (!duplicateResult.passed) {
      context.validationResult.error = duplicateResult.error;
      console.log("❌ Duplicate check FAILED:", duplicateResult.error);
      return context;
    }
    console.log("✅ Duplicate check PASSED");

    // Step 2: BLOCKCHAIN VALIDATION
    console.log("\n🔗 Step 2: BLOCKCHAIN VALIDATION");
    if (request.currency === "SOL") {
      const blockchainResult = await validateBlockchain(request);
      context.validationResult.details!.blockchainValidation = blockchainResult;
      
      if (!blockchainResult.passed) {
        context.validationResult.error = blockchainResult.error;
        console.log("❌ Blockchain validation FAILED:", blockchainResult.error);
        return context;
      }
      console.log("✅ Blockchain validation PASSED");
    } else {
      // For non-SOL currencies, mark as pending validation
      context.validationResult.details!.blockchainValidation = {
        passed: true,
        error: `${request.currency} validation not yet implemented, proceeding with trust`,
      };
      console.log("⚠️ Non-SOL currency, skipping blockchain validation");
    }

    // Step 3: PRICE VALIDATION
    console.log("\n💰 Step 3: PRICE VALIDATION");
    const priceResult = await validatePrice(request);
    context.validationResult.details!.priceValidation = priceResult;
    context.boostHours = priceResult.hours;
    context.calculatedBoostEnd = priceResult.calculatedEnd;
    
    if (!priceResult.passed) {
      context.validationResult.error = priceResult.error;
      console.log("❌ Price validation FAILED:", priceResult.error);
      return context;
    }
    console.log("✅ Price validation PASSED");

    // Step 4: FETCH TOKEN DATA
    console.log("\n🔍 Step 4: FETCH TOKEN DATA");
    const tokenResult = await fetchTokenDataStep(request);
    context.validationResult.details!.tokenDataFetch = {
      passed: tokenResult.success,
      error: tokenResult.error,
    };
    
    if (!tokenResult.success) {
      // Token data fetch failure is a warning, not a blocker
      console.log("⚠️ Token data fetch WARNING:", tokenResult.error);
    } else {
      context.tokenData = tokenResult.data;
      console.log("✅ Token data fetch PASSED:", tokenResult.data?.base_token?.symbol);
    }

    // Step 5: Prepare audit record
    console.log("\n📝 Step 5: PREPARE AUDIT RECORD");
    context.auditRecord = createAuditRecord(request, context);
    console.log("✅ Audit record prepared");

    // Mark transaction as processed
    processedTransactions.add(request.txhash);

    // All validations passed
    context.validationResult.isValid = true;
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ BOOST PAYMENT VALIDATION SUCCESSFUL");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    return context;
  } catch (error: any) {
    console.error("❌ Validation error:", error.message);
    context.validationResult.error = error.message || "Validation failed";
    return context;
  }
}

/**
 * Step 1: Check for duplicate transaction
 */
async function checkDuplicate(
  txhash: string
): Promise<{ passed: boolean; error?: string }> {
  // Check in-memory cache first
  if (processedTransactions.has(txhash)) {
    return {
      passed: false,
      error: "Transaction already used for a boost (cached)",
    };
  }

  // In production, also check the database via backend API
  // This is a placeholder for the actual implementation
  // The real check happens when we forward to the backend

  return { passed: true };
}

/**
 * Step 2: Validate blockchain transaction
 */
async function validateBlockchain(
  request: BoostPaymentRequest
): Promise<{ passed: boolean; error?: string }> {
  // Check if Solana service is configured
  if (!solanaService.isConfigured()) {
    return {
      passed: false,
      error: "Solana service not configured - missing admin wallet address",
    };
  }

  const result = await solanaService.validateTransaction({
    txhash: request.txhash,
    expectedAmount: request.amount,
    senderWalletAddress: request.wallet_address,
  });

  if (!result.verified) {
    return {
      passed: false,
      error: result.error || "Transaction verification failed",
    };
  }

  return { passed: true };
}

/**
 * Step 3: Validate price matches duration
 */
async function validatePrice(
  request: BoostPaymentRequest
): Promise<{ passed: boolean; error?: string; hours?: number; calculatedEnd?: string }> {
  // Extract hours from the provided boost_end_timestamp
  const hours = extractHoursFromTimestamp(request.boost_end_timestamp);
  
  // Special case: Dev test amount
  if (IS_DEVNET && request.amount === 0.00001) {
    return {
      passed: true,
      hours: 12,
      calculatedEnd: calculateBoostEndTimestamp(12),
    };
  }

  // Validate price matches duration
  const validation = validateBoostPrice(
    request.amount,
    hours,
    request.currency as "SOL" | "ETH" | "BNB",
    IS_DEVNET
  );

  if (!validation.isValid) {
    return {
      passed: false,
      error: validation.error,
    };
  }

  // Calculate server-side boost end timestamp
  const calculatedEnd = calculateBoostEndTimestamp(hours);

  return {
    passed: true,
    hours,
    calculatedEnd,
  };
}

/**
 * Step 4: Fetch token data from external APIs
 */
async function fetchTokenDataStep(
  request: BoostPaymentRequest
): Promise<{ success: boolean; data?: TokenData; error?: string }> {
  const result = await tokenDataService.fetchTokenData(
    request.chain_id,
    request.pair_address
  );

  return {
    success: result.success,
    data: result.data,
    error: result.error,
  };
}

/**
 * Step 5: Create audit record for database
 */
function createAuditRecord(
  request: BoostPaymentRequest,
  context: ValidationContext
): BoostAuditRecord {
  return {
    chain_id: request.chain_id,
    pair_address: request.pair_address,
    wallet_address: request.wallet_address,
    amount: request.amount,
    currency: request.currency,
    txhash: request.txhash,
    boost_hours: context.boostHours || 12,
    boost_end_timestamp: context.calculatedBoostEnd || 
      (typeof request.boost_end_timestamp === 'string' 
        ? request.boost_end_timestamp 
        : new Date(request.boost_end_timestamp).toISOString()),
    affiliate_uuid: request.affiliate_uuid || null,
    payment_verified: true,
    verification_timestamp: new Date().toISOString(),
  };
}

/**
 * Clears a transaction from the processed cache (for testing)
 */
export function clearProcessedTransaction(txhash: string): void {
  processedTransactions.delete(txhash);
}

/**
 * Gets the count of processed transactions (for monitoring)
 */
export function getProcessedTransactionCount(): number {
  return processedTransactions.size;
}

export const boostValidationService = {
  validateBoostPayment,
  clearProcessedTransaction,
  getProcessedTransactionCount,
};
