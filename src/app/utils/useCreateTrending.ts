import { useAppKitAccount } from "@reown/appkit/react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import useAuthToken from "./useAuthToken";

const createTrending = async (trendingData: any, token: string) => {
  console.log("📤 Creating trending boost with token:", token ? "Token present" : "No token");
  console.log("📦 Boost data:", {
    chain_id: trendingData.chain_id,
    pair_address: trendingData.pair_address?.substring(0, 10) + "...",
    amount: trendingData.amount,
    currency: trendingData.currency,
    wallet_address: trendingData.wallet_address?.substring(0, 10) + "...",
  });
  
  try {
    const response = await axios.post("/api/trending", trendingData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("✅ Boost created successfully:", response.data);
    return response;
  } catch (error: any) {
    console.error("❌ Failed to create boost:");
    console.error("  Status:", error?.response?.status);
    console.error("  Error:", error?.response?.data);
    console.error("  Message:", error?.message);
    throw error;
  }
};

const useCreateTrending = () => {
  const { address } = useAppKitAccount();
  const { getToken, token } = useAuthToken(address);
  const { mutateAsync, data, error, isPending, isSuccess, isError } =
    useMutation({
      mutationFn: async (adData: any) => {
        let currentToken = token;
        
        // If no token, fetch it and wait for it
        if (!currentToken) {
          console.log("No token found, fetching new token for address:", address);
          await getToken();
          // After getToken, we need to get the token from cookies since state may not update immediately
          const Cookies = (await import("js-cookie")).default;
          currentToken = Cookies.get("authToken") || null;
          console.log("Token after fetch:", currentToken ? "Token retrieved" : "Still no token");
        }
        
        if (!currentToken) {
          throw new Error("Failed to get authentication token. Please reconnect your wallet.");
        }
        
        return createTrending(adData, currentToken);
      },
    });

  return {
    createTrending: mutateAsync,
    data,
    loading: isPending,
    success: isSuccess,
    error: isError ? error.message : null,
  };
};

export default useCreateTrending;
