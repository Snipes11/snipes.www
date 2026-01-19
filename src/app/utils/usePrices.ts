import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const getAdsPrices = async () => {
  const url = "/api/ads/prices";
  const response = await axios.get(url);
  return response.data;
};

const getTickersPrices = async () => {
  const url = "/api/tickers/boost-prices";
  const response = await axios.get(url);
  return response.data;
};

const usePrices = () => {
  const {
    data: adsPrices,
    error: adsError,
    isPending: adsLoading,
    isSuccess: adsSuccess,
    isError: adsIsError,
  } = useQuery({
    queryKey: ["AdsPrices"],
    queryFn: getAdsPrices,
    refetchInterval: 300000, // 5 minutes
  });

  const {
    data: tickersPrices,
    error: tickersError,
    isPending: tickersLoading,
    isSuccess: tickersSuccess,
    isError: tickersIsError,
  } = useQuery({
    queryKey: ["TickersPrices"],
    queryFn: getTickersPrices,
    refetchInterval: 300000, // 5 minutes
  });

  return {
    adsPrices,
    tickersPrices,
    adsLoading,
    tickersLoading,
    adsSuccess,
    tickersSuccess,
    adsError: adsIsError ? adsError.message : null,
    tickersError: tickersIsError ? tickersError.message : null,
  };
};

export default usePrices;
