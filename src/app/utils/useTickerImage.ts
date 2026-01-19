import { useState, useEffect } from 'react';

/**
 * React hook to get ticker image with DexScreener API fallback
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

    // If no image found, try DexScreener API
    const fetchFromDexScreener = async () => {
      if (!ticker?.token_address) {
        setImageUrl(getFallbackAvatar(ticker));
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `https://api.dexscreener.com/latest/dex/tokens/${ticker.token_address}`
        );
        
        if (response.ok) {
          const data = await response.json();
          const pair = data?.pairs?.[0];
          const dexImage = pair?.info?.imageUrl || pair?.baseToken?.image;
          
          if (dexImage) {
            setImageUrl(dexImage);
            return;
          }
        }
      } catch (error) {
        console.error('Error fetching DexScreener image:', error);
      } finally {
        setIsLoading(false);
      }

      // Ultimate fallback
      setImageUrl(getFallbackAvatar(ticker));
    };

    fetchFromDexScreener();
  }, [ticker?.token_address, ticker?.base_token?.symbol]);

  return { imageUrl, isLoading };
}

function getFallbackAvatar(ticker: any): string {
  const symbol = ticker?.base_token?.symbol || ticker?.symbol || 'Token';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
}
