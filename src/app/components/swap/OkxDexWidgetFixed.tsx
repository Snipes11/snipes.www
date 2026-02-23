"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useAppKitNetwork, useAppKitProvider } from "@reown/appkit/react";
import { type Provider } from "@reown/appkit-adapter-solana/react";
import { GetAlert } from "../ui/GetAlert";
import useCreateSwap from "@/app/utils/useSwaps";

// Dynamic import wrapper to prevent webpack issues
const loadOkxWidget = async () => {
  try {
    if (typeof window === 'undefined') return null;
    
    const { createOkxSwapWidget, ProviderType, TradeType } = await import('@okxweb3/dex-widget');
    return { createOkxSwapWidget, ProviderType, TradeType };
  } catch (error) {
    console.error('Failed to load OKX widget:', error);
    return null;
  }
};

export default function OkxDexWidget({
  chainId,
  tokenAddress,
}: {
  chainId: string;
  tokenAddress: string;
}) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const { caipNetwork } = useAppKitNetwork();
  const { walletProvider } = useAppKitProvider<Provider>(
    caipNetwork?.chainNamespace
  );
  const [provider, setProvider] = useState<Provider | null>(null);
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const [alert, setAlert] = useState<{
    message: string;
    type: "error" | "success" | "warning";
    setOpen: boolean;
  } | null>(null);
  const { createSwap, loading, success, error } = useCreateSwap();

  // Set provider when wallet is connected
  useEffect(() => {
    if (walletProvider) {
      setProvider(walletProvider);
    }
  }, [walletProvider]);

  // Initialize OKX widget with dynamic loading
  useEffect(() => {
    const initWidget = async () => {
      if (!widgetRef.current || !provider || widgetLoaded) return;

      try {
        setWidgetError(null);
        console.log("Initializing OKX widget...");
        
        const okxModule = await loadOkxWidget();
        if (!okxModule) {
          throw new Error('Failed to load OKX widget module');
        }

        const { createOkxSwapWidget, ProviderType, TradeType } = okxModule;

        const widget = await createOkxSwapWidget(widgetRef.current, {
          width: 450,
          height: 600,
          provider: provider as any,
          providerType: ProviderType.EVM,
          theme: "dark",
          tradeType: TradeType.SWAP,
          params: {
            fromTokenAddress: "", // Let user select
            toTokenAddress: tokenAddress,
          },
          listeners: {
            onConnectWallet: () => {
              console.log("OKX Widget: Connect wallet requested");
            },
            onSwapInit: (data) => {
              console.log("OKX Widget: Swap initiated", data);
            },
            onSwapSuccess: async (data) => {
              console.log("OKX Widget: Swap success", data);
              
              // Record swap in your backend
              try {
                await createSwap(data.hash, tokenAddress, data.from_amount);
                setAlert({
                  message: "Swap completed successfully!",
                  type: "success",
                  setOpen: true,
                });
              } catch (err) {
                console.error("Failed to record swap:", err);
              }
            },
            onSwapFailed: (data) => {
              console.log("OKX Widget: Swap failed", data);
              setAlert({
                message: `Swap failed: ${data.error || "Unknown error"}`,
                type: "error",
                setOpen: true,
              });
            },
          },
        });

        if (widget) {
          setWidgetLoaded(true);
          console.log("OKX widget initialized successfully");
        }
      } catch (err: any) {
        console.error("Failed to initialize OKX widget:", err);
        setWidgetError(err.message);
        setAlert({
          message: "Failed to load swap widget. Please try refreshing the page.",
          type: "error",
          setOpen: true,
        });
      }
    };

    initWidget();
  }, [provider, tokenAddress, widgetLoaded, createSwap]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (widgetRef.current) {
        widgetRef.current.innerHTML = '';
      }
    };
  }, []);

  if (widgetError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 rounded-lg">
        <div className="text-red-400 mb-4">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">Widget Load Error</h3>
        <p className="text-gray-400 text-center mb-4">
          The swap widget couldn't be loaded due to a compatibility issue.
        </p>
        <p className="text-sm text-gray-500 mb-4">{widgetError}</p>
        <button 
          onClick={() => {
            setWidgetError(null);
            setWidgetLoaded(false);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 rounded-lg">
        <div className="animate-pulse text-tickerGreen mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <p className="text-gray-400">Connect your wallet to start trading</p>
      </div>
    );
  }

  if (!widgetLoaded) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-900 rounded-lg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Loading swap widget...</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div 
        ref={widgetRef} 
        className="w-full"
        style={{ minHeight: '600px' }}
      />
      
      {alert && (
        <GetAlert
          message={alert.message}
          type={alert.type}
          open={alert.setOpen}
          setOpen={(open) => setAlert(open ? alert : null)}
        />
      )}
    </div>
  );
}