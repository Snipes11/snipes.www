import { NextRequest, NextResponse } from 'next/server';

/**
 * Get current price for a token
 * GET /api/charts/[tokenAddress]/price
 */

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tokenAddress: string }> }
) {
  try {
    const { tokenAddress } = await params;

    // Fetch current price from your database or Guardis API
    const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/dex/tokens/solana/${tokenAddress}`;
    
    const response = await fetch(apiUrl, {
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json',
      },
      next: { revalidate: 5 }, // Cache for 5 seconds
    });

    if (!response.ok) {
      // Return 0 values for tokens that don't exist yet
      if (response.status === 404) {
        return NextResponse.json({
          success: true,
          tokenAddress,
          price: 0,
          priceChange24h: 0,
          volume24h: 0,
          timestamp: Date.now(),
        });
      }
      throw new Error(`Guardis API error: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      tokenAddress,
      price: parseFloat(data.priceUsd || '0'),
      priceChange24h: parseFloat(data.priceChange?.h24 || '0'),
      volume24h: parseFloat(data.volume?.h24 || '0'),
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Price API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch price' 
      },
      { status: 500 }
    );
  }
}
