import { useAppKitAccount } from "@reown/appkit/react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import useAuthToken from "./useAuthToken";

const createSwap = async (swapData: any, token: string) => {
  if (!token) {
    throw new Error("Authentication token is required");
  }
  
  console.log("Creating swap with token:", token ? "Present" : "Missing");
  
  const response = await axios.post("/api/swaps", swapData, {
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
  });
  
  console.log("Swap API response:", response.data);
  return response;
};

const useCreateSwap = () => {
  const { address } = useAppKitAccount();
  const { getToken, token } = useAuthToken(address);

  const { mutateAsync, data, error, isPending, isSuccess, isError } =
    useMutation({
      mutationFn: async (swapData: any) => {
        console.log("useCreateSwap: Starting swap creation", { hasToken: !!token });
        
        if (!token) {
          console.log("useCreateSwap: Token missing, fetching...");
          await getToken();
        }
        
        if (!token) {
          throw new Error("Failed to obtain authentication token");
        }
        
        return createSwap(swapData, token);
      },
      onError: (err: any) => {
        console.error("useCreateSwap: Mutation error:", err?.message || err);
      },
      onSuccess: (data) => {
        console.log("useCreateSwap: Mutation success:", data?.data);
      },
    });

  return {
    createSwap: mutateAsync,
    data,
    loading: isPending,
    success: isSuccess,
    error: isError ? error.message : null,
  };
};

export default useCreateSwap;
