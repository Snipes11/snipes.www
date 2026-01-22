/**
 * Utility function to get ticker image from various possible sources
 * Provides multiple fallback strategies for token images
 */
export const getTickerImage = (ticker: any): string => {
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
    // Additional fields for newly listed tokens
    ticker?.logoUrl,
    ticker?.token_logo,
    ticker?.token_image,
  ];

  // Return the first non-null, non-undefined, non-empty image URL
  for (const img of possibleImages) {
    if (img && typeof img === 'string' && img.trim() !== '') {
      return img;
    }
  }

  // If we have a token address, try DexScreener CDN first
  const tokenAddress = ticker?.token_address || ticker?.base_token?.address || ticker?.contract_address;
  if (tokenAddress) {
    const chain = ticker?.chain_id?.toLowerCase() || ticker?.network?.toLowerCase() || 'solana';
    return getDexScreenerImageUrl(tokenAddress, chain);
  }

  // Fallback to generated avatar with token symbol
  const symbol = ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || 'Token';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
};

/**
 * Get DexScreener image URL for a token
 * This can be used as an img src with proper error handling
 */
export const getDexScreenerImageUrl = (tokenAddress: string, chainId?: string): string => {
  if (!tokenAddress) return '';
  
  // DexScreener CDN pattern - this is more reliable than API calls
  // Format: https://dd.dexscreener.com/ds-data/tokens/[chain]/[address].png
  const chain = chainId?.toLowerCase() || 'solana';
  return `https://dd.dexscreener.com/ds-data/tokens/${chain}/${tokenAddress}.png`;
};

/**
 * Get fallback avatar URL
 */
export const getFallbackAvatar = (symbol: string): string => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
};

// Helper to check if image URL is valid
export const isValidImageUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};
