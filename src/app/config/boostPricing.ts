import { BoostPriceOption, DurationPriceMapping } from "../interface/BoostPayment.interface";

/**
 * Boost Pricing Configuration
 * 
 * This configuration defines the available boost durations and their prices.
 * The prices are used for server-side validation to ensure payment matches duration.
 */

// Duration options in hours
export const BOOST_DURATIONS = {
  TWELVE_HOURS: 12,
  ONE_DAY: 24,
  SEVEN_DAYS: 168, // 7 * 24
};

// Price mapping by duration (in hours) and currency
export const BOOST_PRICE_MAP: DurationPriceMapping = {
  [BOOST_DURATIONS.TWELVE_HOURS]: {
    SOL: 0.1,
    ETH: 0.01,
    BNB: 0.05,
  },
  [BOOST_DURATIONS.ONE_DAY]: {
    SOL: 0.2,
    ETH: 0.02,
    BNB: 0.1,
  },
  [BOOST_DURATIONS.SEVEN_DAYS]: {
    SOL: 1.0,
    ETH: 0.1,
    BNB: 0.5,
  },
};

// Dev/test pricing (very small amounts for devnet testing)
export const DEV_BOOST_PRICE_MAP: DurationPriceMapping = {
  [BOOST_DURATIONS.TWELVE_HOURS]: {
    SOL: 0.00001,
    ETH: 0.00001,
    BNB: 0.00001,
  },
  [BOOST_DURATIONS.ONE_DAY]: {
    SOL: 0.00002,
    ETH: 0.00002,
    BNB: 0.00002,
  },
  [BOOST_DURATIONS.SEVEN_DAYS]: {
    SOL: 0.00005,
    ETH: 0.00005,
    BNB: 0.00005,
  },
};

/**
 * Gets the expected price for a given duration and currency
 * 
 * @param hours - Boost duration in hours
 * @param currency - Payment currency
 * @param isDevnet - Whether to use devnet pricing
 * @returns Expected price or null if not found
 */
export function getExpectedPrice(
  hours: number,
  currency: "SOL" | "ETH" | "BNB",
  isDevnet: boolean = false
): number | null {
  const priceMap = isDevnet ? DEV_BOOST_PRICE_MAP : BOOST_PRICE_MAP;
  
  // Find closest duration (handle slight variations)
  const availableDurations = Object.keys(priceMap).map(Number);
  const closestDuration = availableDurations.reduce((prev, curr) => {
    return Math.abs(curr - hours) < Math.abs(prev - hours) ? curr : prev;
  });
  
  // Only match if within 1 hour tolerance
  if (Math.abs(closestDuration - hours) <= 1) {
    return priceMap[closestDuration]?.[currency] ?? null;
  }
  
  return null;
}

/**
 * Validates if the paid amount matches the expected price for the duration
 * 
 * @param paidAmount - Amount paid by user
 * @param hours - Boost duration in hours
 * @param currency - Payment currency
 * @param isDevnet - Whether to use devnet pricing
 * @returns Validation result with details
 */
export function validateBoostPrice(
  paidAmount: number,
  hours: number,
  currency: "SOL" | "ETH" | "BNB",
  isDevnet: boolean = false
): { isValid: boolean; expectedAmount: number | null; tolerance: number; error?: string } {
  const expectedPrice = getExpectedPrice(hours, currency, isDevnet);
  
  if (expectedPrice === null) {
    return {
      isValid: false,
      expectedAmount: null,
      tolerance: 0,
      error: `No pricing found for ${hours} hours duration`,
    };
  }
  
  // Allow 1% tolerance for rounding/fees
  const tolerance = expectedPrice * 0.01;
  const isValid = paidAmount >= expectedPrice - tolerance;
  
  return {
    isValid,
    expectedAmount: expectedPrice,
    tolerance,
    error: isValid ? undefined : `Payment mismatch. Expected: ${expectedPrice} ${currency}, Received: ${paidAmount} ${currency}`,
  };
}

/**
 * Calculates the boost end timestamp from duration hours
 * 
 * @param hours - Boost duration in hours
 * @returns ISO timestamp string
 */
export function calculateBoostEndTimestamp(hours: number): string {
  const now = new Date();
  const endTime = new Date(now.getTime() + hours * 60 * 60 * 1000);
  return endTime.toISOString();
}

/**
 * Extracts hours from a boost end timestamp
 * 
 * @param boostEndTimestamp - ISO timestamp or Unix timestamp (ms)
 * @returns Number of hours from now
 */
export function extractHoursFromTimestamp(boostEndTimestamp: string | number): number {
  const endTime = typeof boostEndTimestamp === 'string' 
    ? new Date(boostEndTimestamp).getTime()
    : boostEndTimestamp;
  const now = Date.now();
  const hoursRemaining = (endTime - now) / (1000 * 60 * 60);
  return Math.ceil(hoursRemaining);
}

/**
 * Get all available boost options for API response
 * 
 * @param isDevnet - Whether to use devnet pricing
 * @returns Array of boost price options
 */
export function getBoostPriceOptions(isDevnet: boolean = false): BoostPriceOption[] {
  const priceMap = isDevnet ? DEV_BOOST_PRICE_MAP : BOOST_PRICE_MAP;
  
  return Object.entries(priceMap).map(([hours, prices]) => ({
    hours: Number(hours),
    prices: [
      { chainId: "0", price: prices.SOL, currency: "SOL" },
      { chainId: "1", price: prices.ETH, currency: "ETH" },
      { chainId: "56", price: prices.BNB, currency: "BNB" },
    ],
  }));
}
