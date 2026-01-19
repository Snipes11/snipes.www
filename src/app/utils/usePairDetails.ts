import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchPairDetails = async (chainId: string, pairAddress: string) => {
  const url = `/api/tickers/pairs/${chainId}/${pairAddress}`;
  const response = await axios.get(url);
  return response.data;
};

const usePairDetails = (chainId?: string, pairAddress?: string) => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["pairDetails", chainId, pairAddress],
    queryFn: () => fetchPairDetails(chainId!, pairAddress!),
    enabled: !!chainId && !!pairAddress,
    refetchInterval: 300000, // 5 minutes
  });

  return {
    pairDetails: data,
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default usePairDetails;
