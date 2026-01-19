export interface Ticker {
  id: number;
  chain_id: string;
  dex_id: string;
  token_address: string;
  symbol: string;
  pair_address: string;
  category?: string; // ai, utility, blockchain, memes, gamefi, defi
  base_token: {
    name: string;
    symbol: string;
    address: string;
  };
  quote_token: {
    name: string;
    symbol: string;
    address: string;
  };
  price_native: string;
  price_usd: string;
  txns: {
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    m5: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  volume: {
    h1: number;
    h6: number;
    m5: number;
    h24: number;
  };
  price_change: {
    h1: number;
    h6: number;
    m5: number;
    h24: number;
  };
  liquidity: {
    usd: number;
    base: number;
    quote: number;
  };
  fdv: string;
  market_cap: string;
  pair_created_at: string;
  info: {
    socials: { url: string; type: string }[];
    imageUrl: string;
    websites: { url: string; label: string }[];
  };
  boost_end_timestamp: string | null;
  updated_at: string;
  created_at: string;
}
