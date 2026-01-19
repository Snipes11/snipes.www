export default interface FormPayAdsInterface {
  title: string;
  description: string;
  target_url: string;
  image_url: string;
  placement_type: "top" | "bottom" | null;
  amount: number;
  currency: "SOL" | "ETH" | null;
  end_timestamp: string;
}
