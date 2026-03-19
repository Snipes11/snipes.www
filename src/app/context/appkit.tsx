"use client";

import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import {
  mainnet,
  solana,
  bsc,
  base,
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
// Mainnet networks only
const networks = [mainnet, bsc, solana, base];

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
    "--w3m-z-index": "99999",
  },
  // Mobile connection improvements
  enableWalletConnect: true,
  enableInjected: true,
  enableEIP6963: true,
  enableCoinbase: true,
  // Set default network to avoid showing network selector
  defaultNetwork: mainnet,
  // Mobile modal configuration
  termsConditionsUrl: undefined,
  privacyPolicyUrl: undefined,
  // Ensure all wallets are shown
  includeWalletIds: undefined, // Show all available wallets
  excludeWalletIds: undefined, // Don't exclude any
  featuredWalletIds: [
    'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96', // MetaMask
    '4622a2b2d6af1c9844944291e5e7351a6aa24cd7b23099efac1b2fd875da31a0', // Trust Wallet
    'fd20dc426fb37566d803205b19bbc1d4096b248ac04548e3cfb6b3a38bd033aa', // Coinbase
    '1ae92b26df02f0abca6304df07debccd18262fdf5fe82daa81593582dac9a369', // Rainbow
    '38f5d18bd8522c244bdd70cb4a68e0e718865155811c043f052fb9f1c51de662', // Phantom
  ],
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
