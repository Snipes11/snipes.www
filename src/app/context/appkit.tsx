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
import { useAppKitAccount, useAppKitState } from "@reown/appkit/react";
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
  const { open: modalOpen } = useAppKitState();

  // ── Mobile wallet grid injection ──────────────────────────────────────────
  // The AppKit modal uses nested Shadow DOM. CSS custom properties cascade
  // into shadow roots, but layout changes (grid vs list) require injecting
  // a <style> tag directly into each shadow root.
  useEffect(() => {
    if (!modalOpen) return;

    const CSS_MARKER = 'data-tb-wallet-grid';

    // Injected into w3m-connect-*-widget shadow roots — turns the wallet list
    // from a vertical flex column into a 4-column grid on mobile.
    const CONTAINER_CSS = `
      @media (max-width: 768px) {
        wui-flex {
          display: grid !important;
          grid-template-columns: repeat(4, 1fr) !important;
          gap: 10px !important;
          padding: 4px 0 !important;
        }
      }
    `;

    // Injected into wui-list-wallet shadow roots — shows only the logo in a
    // styled box, hiding the wallet name and chevron.
    const WALLET_ITEM_CSS = `
      @media (max-width: 768px) {
        button {
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 8px 4px !important;
          height: 68px !important;
          width: 100% !important;
          column-gap: 0 !important;
          border-radius: 14px !important;
          background: rgba(255,255,255,0.05) !important;
          border: 1px solid rgba(255,255,255,0.09) !important;
          transition: background 0.15s, border-color 0.15s !important;
        }
        button:hover, button:active {
          background: rgba(94,194,34,0.12) !important;
          border-color: rgba(94,194,34,0.45) !important;
        }
        button > wui-text:nth-child(2) { display: none !important; }
        button > wui-icon { display: none !important; }
        button > wui-tag { display: none !important; }
      }
    `;

    const GRID_TARGETS = new Set([
      'w3m-connect-featured-widget',
      'w3m-connect-announced-widget',
      'w3m-connect-injected-widget',
      'w3m-connect-recommended-widget',
      'w3m-connect-recent-widget',
      'w3m-connect-external-widget',
    ]);

    const injectIntoShadow = (tag: string, shadow: ShadowRoot) => {
      if (shadow.querySelector(`[${CSS_MARKER}]`)) return;
      const style = document.createElement('style');
      style.setAttribute(CSS_MARKER, '1');
      style.textContent = tag === 'wui-list-wallet' ? WALLET_ITEM_CSS : CONTAINER_CSS;
      shadow.appendChild(style);
    };

    const walk = (root: Element | ShadowRoot) => {
      root.querySelectorAll('*').forEach((el) => {
        const tag = el.tagName.toLowerCase();
        const shadow = (el as any).shadowRoot as ShadowRoot | null;
        if (!shadow) return;
        if (tag === 'wui-list-wallet' || GRID_TARGETS.has(tag)) {
          injectIntoShadow(tag, shadow);
        }
        walk(shadow);
      });
    };

    const inject = () => {
      const modal = document.querySelector('w3m-modal');
      if (modal) walk(modal);
    };

    inject();
    const t = setTimeout(inject, 300);
    return () => clearTimeout(t);
  }, [modalOpen]);
  // ─────────────────────────────────────────────────────────────────────────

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
