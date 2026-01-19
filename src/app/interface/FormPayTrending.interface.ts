export default interface FormPayTrending {
  chain_id: string;
  coin_name: string;
  pair_address: string;
  amount: number;
  currency: "SOL" | "ETH" | null;
  boost_end_timestamp: number;
}
