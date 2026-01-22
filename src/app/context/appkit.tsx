"use client";

import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import {
  mainnet,
  sepolia,
  solana,
  solanaTestnet,
  solanaDevnet,
  bsc,
  bscTestnet,
} from "@reown/appkit/networks";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAppKitAccount } from "@reown/appkit/react";
import { useEffect } from "react";
// solana
import { SolanaAdapter } from "@reown/appkit-adapter-solana/react";
import {
  PhantomWalletAdapter,
  CoinbaseWalletAdapter,
  SolflareWalletAdapter,
} from "@solana/wallet-adapter-wallets";
import useAuthToken from "../utils/useAuthToken";
import { IS_DEVNET } from "../utils/networkConfig";

const solanaWeb3JsAdapter = new SolanaAdapter({
  wallets: [
    new PhantomWalletAdapter(),
    new SolflareWalletAdapter(),
    new CoinbaseWalletAdapter(),
  ],
  // Mobile wallet configuration
  preferredWallet: 'phantom',
});

// 1. Get projectId at https://cloud.reown.com
const projectId = "bc6521279c02a0a494155aef4bc44f84";

// 2. Create a metadata object
const metadata = {
  name: "Ticker Booster",
  description: "Ticker Booster - Crypto token boosting platform",
  url: typeof window !== 'undefined' ? window.location.origin : "https://tickerbooster.com",
  icons: ["https://tickerbooster.com/logo.svg"],
};

// 3. Create the AppKit instance
// Networks are configured based on NEXT_PUBLIC_NETWORK_MODE env variable
const networks = IS_DEVNET 
  ? [sepolia, bscTestnet, solanaDevnet] // Devnet/Testnet networks
  : [mainnet, bsc, solana]; // Mainnet networks

createAppKit({
  adapters: [new EthersAdapter(), solanaWeb3JsAdapter],
  metadata,
  networks,
  projectId,
  features: {
    analytics: true,
    swaps: false,
    receive: false,
    send: false,
    onramp: false,
    // Mobile-specific features
    email: false,
    socials: [],
  },
  themeMode: 'dark',
  themeVariables: {
    "--w3m-accent": "#5EC222",
    "--w3m-border-radius-master": "1px",
    // Mobile-specific styling
    "--w3m-font-size-master": "14px",
  },
  // Mobile connection improvements
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
});

export function AppKit({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient();
  const { isConnected, address } = useAppKitAccount();
  const { getToken } = useAuthToken(address);

  useEffect(() => {
    if (isConnected) {
      getToken();
    }
  }, [isConnected, getToken]);

  // Mobile-specific connection handling
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isConnected) {
        // Refresh connection when app becomes visible on mobile
        getToken();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isConnected, getToken]);

  return (
    <>
      <QueryClientProvider client={queryClient}>
        {children} <ReactQueryDevtools />
      </QueryClientProvider>
    </>
  );
}
