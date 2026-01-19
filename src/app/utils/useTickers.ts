import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchTickers = async () => {
  const url = `/api/tickers`;
  const response = await axios.get(url);
  return response.data.data;
};

const useActiveTickers = () => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["tickers"],
    queryFn: () => fetchTickers(),
    refetchInterval: 300000, // 5 minutes
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useActiveTickers;
