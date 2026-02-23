// Portfolio Interfaces
export interface Asset {
  id: string;
  symbol: string;
  name: string;
  balance: string;
  balanceUsd: number;
  price: number;
  priceChange24h: number;
  network: string;
  contractAddress?: string;
  iconUrl?: string;
  decimals?: number;
}

export interface Transaction {
  id: string;
  hash: string;
  type: 'send' | 'receive' | 'swap' | 'contract_interaction';
  status: 'confirmed' | 'pending' | 'failed';
  timestamp: number;
  network: string;
  from: string;
  to: string;
  amount?: string;
  amountUsd?: number;
  symbol?: string;
  gasUsed?: string;
  gasFee?: string;
  gasPrice?: string;
  blockNumber?: number;
  confirmations?: number;
}

export interface PortfolioSummary {
  totalValueUsd: number;
  totalValueChange24h: number;
  totalValueChangePercent24h: number;
  assetsCount: number;
  networksCount: number;
  lastUpdated: number;
}

export interface NetworkBalance {
  network: string;
  networkName: string;
  totalValueUsd: number;
  assetsCount: number;
  nativeBalance: string;
  nativeSymbol: string;
  nativeValueUsd: number;
}

export interface PortfolioFilters {
  networks: string[];
  assetTypes: string[];
  minValue: number;
  hideSmallBalances: boolean;
}

export interface TransactionFilters {
  networks: string[];
  types: string[];
  status: string[];
  dateRange: {
    start?: Date;
    end?: Date;
  };
}

export interface UsePortfolioReturn {
  summary: PortfolioSummary | null;
  assets: Asset[];
  transactions: Transaction[];
  networkBalances: NetworkBalance[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}