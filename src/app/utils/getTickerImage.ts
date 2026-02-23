/**
 * Utility function to get ticker image from various possible sources
 * Priority: CoinGecko (via info.imageUrl, set during CoinGecko enrichment) → Guardis API fields → generated avatar
 */
export const getTickerImage = (ticker: any): string => {
  // Try all possible image field locations in order of priority:
  // 1. info.imageUrl — populated by CoinGecko enrichment or Guardis API
  // 2. Additional Guardis/backend token image fields as fallback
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
    ticker?.token_logo,
    ticker?.token_image,
    ticker?.logo_uri,
    ticker?.icon_url,
    ticker?.avatar,
    ticker?.profile_image
  ];

  // Return the first valid image URL
  for (const img of possibleImages) {
    if (img && typeof img === 'string' && img.trim() !== '' && isValidImageUrl(img)) {
      return img;
    }
  }

  // Try CoinGecko URL from coingecko_id if stored on the token
  const coingeckoId = ticker?.coingecko_id;
  if (coingeckoId) {
    return `https://assets.coingecko.com/coins/images/1/small/${coingeckoId}.png`;
  }

  // Final fallback: generated avatar with token symbol
  const symbol = ticker?.base_token?.symbol || ticker?.symbol || ticker?.ticker || 'Token';
  return getFallbackAvatar(symbol);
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
