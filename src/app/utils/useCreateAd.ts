import { useAppKitAccount } from "@reown/appkit/react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import useAuthToken from "./useAuthToken";

const createAd = async (adData: any, token: string) => {
  console.log("📤 Creating ad with token:", token ? "Token present" : "No token");
  console.log("📦 Ad data:", {
    title: adData.title,
    placement_type: adData.placement_type,
    amount: adData.amount,
    currency: adData.currency,
  });
  
  try {
    const response = await axios.post("/api/ads", adData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("✅ Ad created successfully:", response.data);
    return response;
  } catch (error: any) {
    console.error("❌ Failed to create ad:");
    console.error("  Status:", error?.response?.status);
    console.error("  Error:", error?.response?.data);
    console.error("  Message:", error?.message);
    throw error;
  }
};

const useCreateAd = () => {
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
        
        return createAd(adData, currentToken);
      },
    });

  return {
    createAd: mutateAsync,
    data,
    loading: isPending,
    success: isSuccess,
    error: isError ? error.message : null,
  };
};

export default useCreateAd;
