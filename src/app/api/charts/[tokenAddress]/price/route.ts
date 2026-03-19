import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";

/**
 * GET /api/charts/[tokenAddress]/price?chain=ethereum
 * Proxies to: GET {BACKEND}/api/charts/{tokenAddress}/price?chain=…
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tokenAddress: string }> }
) {
  try {
    const { tokenAddress } = await params;
    const chain = request.nextUrl.searchParams.get('chain') || 'ethereum';

    if (!tokenAddress || tokenAddress.length < 6) {
      return NextResponse.json({ success: false, error: 'Invalid token address' }, { status: 400 });
    }

    // Primary: GET /api/charts/{tokenAddress}/price?chain=…
    try {
      const url = `${BACKEND}/api/charts/${tokenAddress}/price?chain=${chain}`;
      console.log(`📡 [price] ${url}`);
      const { data } = await axios.get(url, { timeout: 8000 });

      return NextResponse.json({
        success: true,
        tokenAddress,
        chain,
        price:          parseFloat(data.price ?? data.priceUsd ?? data.price_usd ?? '0'),
        priceChange24h: parseFloat(data.priceChange24h ?? data.price_change?.h24 ?? '0'),
        volume24h:      parseFloat(data.volume24h ?? data.volume?.h24 ?? '0'),
        timestamp:      data.timestamp ?? Date.now(),
      });
    } catch (primaryErr: any) {
      console.warn(`⚠️ [price] Primary failed (${primaryErr.message}), trying indexed-tokens`);
    }

    // Fallback: derive price from /indexed-tokens/{chain}/{tokenAddress}
    const fallbackUrl = `${BACKEND}/indexed-tokens/${chain}/${tokenAddress}`;
    const { data: fb } = await axios.get(fallbackUrl, { timeout: 8000 });
    const token = fb?.token ?? fb?.pair ?? fb?.data ?? (Array.isArray(fb) ? fb[0] : null) ?? fb;

    return NextResponse.json({
      success: true,
      tokenAddress,
      chain,
      price:          parseFloat(token?.price_usd ?? '0'),
      priceChange24h: parseFloat(token?.price_change?.h24 ?? '0'),
      volume24h:      parseFloat(token?.volume?.h24 ?? '0'),
      timestamp:      Date.now(),
    });
  } catch (error: any) {
    console.error('❌ [price] Error:', error?.message ?? error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to fetch price' },
      { status: error?.response?.status ?? 500 }
    );
  }
}
