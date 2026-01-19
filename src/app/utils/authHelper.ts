// Server-side authentication helper for API routes
import axios from "axios";
import { getServerApiUrl } from "./apiConfig";

// Cache for auth token to avoid multiple requests
let cachedToken: string | null = null;
let tokenExpiry: number = 0;

/**
 * Get or fetch JWT authentication token for backend API calls
 * This should be called from Next.js API routes (server-side only)
 */
export async function getAuthToken(): Promise<string | null> {
  // Return cached token if still valid (within 1 hour)
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    // Use a service wallet address for server-side API calls
    // This should be set in environment variables
    const serviceWallet = process.env.SERVICE_WALLET_ADDRESS || "SERVICE_WALLET";
    
    const response = await axios.post(
      getServerApiUrl("auth/token"),
      { wallet_address: serviceWallet },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );

    if (response.data.token) {
      cachedToken = response.data.token;
      // Cache token for 1 hour
      tokenExpiry = Date.now() + (60 * 60 * 1000);
      return cachedToken;
    }

    return null;
  } catch (error: any) {
    console.error("❌ Failed to get auth token:", error?.response?.data || error.message);
    return null;
  }
}

/**
 * Make authenticated request to backend API
 */
export async function makeAuthenticatedRequest(
  method: "GET" | "POST" | "PUT" | "DELETE",
  endpoint: string,
  data?: any
) {
  const token = await getAuthToken();
  const url = getServerApiUrl(endpoint);

  const config: any = {
    method,
    url,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    timeout: 10000,
  };

  if (data && (method === "POST" || method === "PUT")) {
    config.data = data;
  }

  return axios(config);
}
