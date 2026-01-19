import { useEffect, useRef, useState } from "react";
import {
  createOkxSwapWidget,
  ProviderType,
  TradeType,
} from "@okxweb3/dex-widget";
import { useAppKitNetwork, useAppKitProvider } from "@reown/appkit/react";
import { type Provider } from "@reown/appkit-adapter-solana/react";
import { GetAlert } from "../ui/GetAlert";
import useCreateSwap from "@/app/utils/useSwaps"; // Assurez-vous d'importer votre hook ici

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
  const [alert, setAlert] = useState<{
    message: string;
    type: "error" | "success" | "warning";
    setOpen: boolean;
  } | null>(null);
  const { createSwap, loading, success, error } = useCreateSwap();

  useEffect(() => {
    console.log("Checking for Solana provider");
    if (window.solana) {
      setProvider(window.solana);
    } else {
      console.warn("Solana provider not available.");
      setAlert({
        message:
          "Solana provider unavailable. Please install Phantom Wallet.",
        type: "error",
        setOpen: true,
      });
    }
  }, []);

  const handleSwapSuccess = async (swapDetails: any) => {
    console.log("Swap successful - Full details:", swapDetails);

    try {
      // Extract relevant data from OKX widget event
      const walletAddress = swapDetails?.walletAddress || swapDetails?.fromAddress || provider?.publicKey?.toString();
      const amount = swapDetails?.fromAmount || swapDetails?.amount || "0";
      const txHash = swapDetails?.hash || swapDetails?.txHash || swapDetails?.transactionHash;

      if (!walletAddress || !txHash) {
        console.error("Missing required swap data:", { walletAddress, txHash });
        setAlert({
          message: "Swap completed but failed to record transaction details",
          type: "warning",
          setOpen: true,
        });
        return;
      }

      const swapData = {
        chain_id: chainId,
        wallet_address: walletAddress,
        amount: amount.toString(),
        txhash: txHash,
      };

      console.log("Sending swap data to backend:", swapData);
      await createSwap(swapData);
      
      console.log("Swap registered successfully");
      setAlert({
        message: "Swap completed and recorded successfully!",
        type: "success",
        setOpen: true,
      });
    } catch (err: any) {
      console.error("Error recording swap:", err?.message || err);
      setAlert({
        message: "Swap completed but failed to record: " + (err?.message || "Unknown error"),
        type: "error",
        setOpen: true,
      });
    }
  };

  useEffect(() => {
    if (!provider) {
      console.warn("Provider not defined, waiting...");
      return;
    }

    console.log("Initializing OKX widget with:", {
      chainId,
      tokenAddress,
      providerType: "SOLANA",
      hasReferrerConfig: !!process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET
    });

    const params = {
      chainIds: [501], // Solana only
      theme: "dark",
      tradeType: TradeType.SWAP,
      providerType: ProviderType.SOLANA,
      lang: "en_us",
      provider,
      baseUrl: "https://www.okx.com",
      width: "100%",
      tokenPair: {
        fromToken: tokenAddress,
        toToken: "11111111111111111111111111111111", // SOL native token
        fromChain: 501, // Solana
        toChain: 501, // Solana
        feeConfig: process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET ? {
          501: {
            referrerAddress:
              process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET,
          },
        } : undefined,
      },
    };

    const initialConfig = {
      params,
      provider,
      listeners: [
        {
          event: "ON_CONNECT_WALLET",
          handler: () => {
            provider.enable();
          },
        },
        {
          event: "ON_SWAP_SUCCESS", // Événement lorsque le swap est réussi
          handler: handleSwapSuccess, // Appel de la fonction externe pour traiter le swap
        },
      ],
    };

    const widgetHandler = createOkxSwapWidget(widgetRef.current, initialConfig);

    return () => {
      widgetHandler?.destroy();
    };
  }, [provider, chainId, tokenAddress, createSwap]);

  if (alert) {
    return (
      <GetAlert
        message={alert.message}
        type={alert.type}
        setOpen={alert.setOpen}
      />
    );
  }

  return <div ref={widgetRef} />;
}
