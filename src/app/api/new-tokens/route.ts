import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const size = Math.min(parseInt(searchParams.get('size') || '50'), 100);
    const status = searchParams.get('status') || 'active';

    // For now, we'll mock the response since we don't have a backend
    // In production, this would connect to your ticker-booster-api
    const mockTokens = generateMockTokens(size, page, status);

    return NextResponse.json({
      tokens: mockTokens,
      pagination: {
        page,
        size,
        total: 1000, // Mock total
        pages: Math.ceil(1000 / size)
      },
      meta: {
        status,
        timestamp: new Date().toISOString()
      }
    }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching new tokens:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch new tokens" },
      { status: 500 }
    );
  }
}

function generateMockTokens(size: number, page: number, status: string) {
  const tokens = [];
  const statuses = ['active', 'verified', 'flagged', 'inactive'];
  const chains = ['solana', 'ethereum', 'bsc'];
  
  for (let i = 0; i < size; i++) {
    const tokenId = (page - 1) * size + i + 1;
    const randomStatus = status === 'all' ? statuses[Math.floor(Math.random() * statuses.length)] : status;
    const chain = chains[Math.floor(Math.random() * chains.length)];
    
    tokens.push({
      id: tokenId,
      name: `Token ${String.fromCharCode(65 + (tokenId % 26))}${tokenId}`,
      symbol: `TOK${tokenId}`,
      address: generateRandomAddress(chain),
      chain: chain,
      status: randomStatus,
      createdAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      discoveredAt: new Date(Date.now() - Math.random() * 60 * 60 * 1000).toISOString(),
      metadata: {
        description: `A new token discovered on ${chain}`,
        totalSupply: Math.floor(Math.random() * 1000000000).toString(),
        decimals: 9,
        hasLiquidity: Math.random() > 0.3,
        liquidityAmount: Math.random() > 0.3 ? Math.floor(Math.random() * 100000) : 0,
        socialLinks: {
          twitter: Math.random() > 0.5 ? `https://twitter.com/token${tokenId}` : null,
          telegram: Math.random() > 0.7 ? `https://t.me/token${tokenId}` : null,
          website: Math.random() > 0.6 ? `https://token${tokenId}.com` : null
        },
        logoUrl: `https://ui-avatars.com/api/?name=TOK${tokenId}&background=random&color=fff&size=128`
      },
      trendingScore: Math.floor(Math.random() * 100),
      volume24h: Math.floor(Math.random() * 50000),
      priceChange24h: (Math.random() - 0.5) * 20
    });
  }
  
  return tokens;
}

function generateRandomAddress(chain: string): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  
  if (chain === 'solana') {
    // Solana addresses are typically 32-44 characters
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } else {
    // Ethereum/BSC addresses
    result = '0x';
    const hexChars = '0123456789abcdef';
    for (let i = 0; i < 40; i++) {
      result += hexChars.charAt(Math.floor(Math.random() * hexChars.length));
    }
  }
  
  return result;
}