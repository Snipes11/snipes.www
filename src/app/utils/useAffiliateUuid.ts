import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import useAuthToken from "./useAuthToken";
import { useAppKitAccount } from "@reown/appkit/react";

const fetchAffiliateUuid = async (chainId: string, walletAddress: string) => {
  const url = `api/affiliates/${chainId}/${walletAddress}`;
  const response = await axios.get(url);
  return response.data.uuid;
};

const fetchAffiliateEarnings = async (
  affiliateUuid: string,
  year: number,
  month: number,
  token: string
) => {
  const url = `api/affiliates/earnings`;

  const response = await axios.post(
    url,
    {
      affiliateUuid,
      year,
      month,
    },
    {
      headers: {
        Authorization: token,
      },
    }
  );

  return response.data;
};

export const useAffiliateUuid = (chainId: string, walletAddress: string) => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["affiliate_uuid", chainId, walletAddress],
    queryFn: () => fetchAffiliateUuid(chainId, walletAddress),
    refetchInterval: 300000, // 5 minutes
  });

  return {
    affiliate_uuid: data ?? null,
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export const useEarnings = (
  affiliateUuid: string,
  year: number,
  month: number
) => {
  const { address } = useAppKitAccount();
  const { getToken, token } = useAuthToken(address);
  if (!token) {
    getToken();
  }
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["affiliate_earnings", affiliateUuid, year, month],
    queryFn: () => fetchAffiliateEarnings(affiliateUuid, year, month, token),
    enabled: !!affiliateUuid && !!getToken,
    refetchInterval: 300000, // 5 minutes
  });

  return {
    earnings: data?.distributions ?? {},
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};
