import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchAds = async () => {
  const url = "/api/ads-display";
  const response = await axios.get(url);
  return response.data.data;
};

const useDisplayAds = () => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["ads-display"],
    queryFn: () => fetchAds(),
    refetchInterval: 300000, // 5 minutes
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useDisplayAds;
