import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const useDebounce = (value: string, delay: number = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const fetchSuggestions = async (query: string, isEnterPressed: boolean) => {
  if (!query.trim()) return [];

  const fullParam = isEnterPressed ? "&full=1" : "";
  const { data } = await axios.get(
    `/api/tickers/search?query=${query}${fullParam ? fullParam : ""}`
  );
  return data.data || [];
};

const useTickerSearch = (searchQuery: string, isEnterPressed: boolean) => {
  const debouncedQuery = useDebounce(searchQuery, 300);

  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["ticker-search", debouncedQuery, isEnterPressed],
    queryFn: () => fetchSuggestions(debouncedQuery, isEnterPressed),
    enabled: !!debouncedQuery,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    suggestions: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useTickerSearch;
