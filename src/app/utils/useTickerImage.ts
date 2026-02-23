import { useState, useEffect } from 'react';

/**
 * React hook to get ticker image with fallback avatar generation
 * This provides a better user experience with loading states
 */
export function useTickerImage(ticker: any) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Try all possible image field locations in the ticker data
    const possibleImages = [
      ticker?.info?.imageUrl,
      ticker?.info?.image_url,
      ticker?.info?.logo,
      ticker?.info?.logoUrl,
      ticker?.base_token?.image,
      ticker?.base_token?.imageUrl,
      ticker?.base_token?.image_url,
      ticker?.base_token?.logo,
      ticker?.base_token?.logoUrl,
      ticker?.logo_url,
      ticker?.logoUrl,
      ticker?.image_url,
      ticker?.imageUrl,
      ticker?.logo,
      ticker?.image,
    ];

    // Find first valid image URL
    let foundImage = '';
    for (const img of possibleImages) {
      if (img && typeof img === 'string' && img.trim() !== '') {
        foundImage = img;
        break;
      }
    }

    if (foundImage) {
      setImageUrl(foundImage);
      return;
    }

    // If no image found, try Guardis API then CoinGecko as fallback
    const fetchImage = async () => {
      if (!ticker?.token_address) {
        setImageUrl(getFallbackAvatar(ticker));
        return;
      }

      setIsLoading(true);
      const chain = ticker?.chain_id?.toLowerCase() || 'solana';
      const GUARDIS_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.guardis.finance';

      // 1. Try Guardis Finance for token metadata image
      try {
        const response = await fetch(
          `${GUARDIS_BASE}/tokens/${chain}/${ticker.token_address}`,
          { signal: AbortSignal.timeout(4000) }
        );
        if (response.ok) {
          const data = await response.json();
          const img =
            data?.imageUrl || data?.logoUrl || data?.logo ||
            data?.image || data?.info?.imageUrl;
          if (img) { setImageUrl(img); setIsLoading(false); return; }
        }
      } catch { /* Guardis doesn't have this token */ }

      // 2. Fall back to CoinGecko contract lookup for image
      const CG_PLATFORM_MAP: Record<string, string> = {
        ethereum: 'ethereum', eth: 'ethereum',
        bsc: 'binance-smart-chain', bnb: 'binance-smart-chain',
        solana: 'solana', sol: 'solana', base: 'base',
      };
      const platform = CG_PLATFORM_MAP[chain] ?? 'solana';
      try {
        const cgRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${platform}/contract/${ticker.token_address}`,
          { signal: AbortSignal.timeout(6000) }
        );
        if (cgRes.ok) {
          const cgData = await cgRes.json();
          const img = cgData?.image?.large || cgData?.image?.small || cgData?.image?.thumb;
          if (img) { setImageUrl(img); setIsLoading(false); return; }
        }
      } catch { /* no CoinGecko listing */ }

      setIsLoading(false);
      setImageUrl(getFallbackAvatar(ticker));
    };

    fetchImage();
  }, [ticker?.token_address, ticker?.base_token?.symbol]);

  return { imageUrl, isLoading };
}

function getFallbackAvatar(ticker: any): string {
  const symbol = ticker?.base_token?.symbol || ticker?.symbol || 'Token';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
}
