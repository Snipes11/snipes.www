import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    const recentTokens = generateRecentTokens(limit);

    return NextResponse.json({
      tokens: recentTokens,
      meta: {
        limit,
        timestamp: new Date().toISOString(),
        count: recentTokens.length
      }
    }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching recent tokens:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch recent tokens" },
      { status: 500 }
    );
  }
}

function generateRecentTokens(limit: number) {
  const tokens = [];
  const chains = ['solana', 'ethereum', 'bsc'];
  const statuses = ['active', 'verified', 'pending'];
  
  for (let i = 0; i < limit; i++) {
    const tokenId = Date.now() + i;
    const chain = chains[Math.floor(Math.random() * chains.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    // Generate more recent timestamps (within last few hours)
    const minutesAgo = Math.floor(Math.random() * 180); // Last 3 hours
    const discoveredAt = new Date(Date.now() - minutesAgo * 60 * 1000);
    
    tokens.push({
      id: tokenId,
      name: `NewToken ${String.fromCharCode(65 + (i % 26))}${i + 1}`,
      symbol: `NEW${i + 1}`,
      address: generateRandomAddress(chain),
      chain: chain,
      status: status,
      discoveredAt: discoveredAt.toISOString(),
      metadata: {
        description: `Recently discovered token on ${chain}`,
        totalSupply: Math.floor(Math.random() * 1000000000).toString(),
        decimals: chain === 'solana' ? 9 : 18,
        hasLiquidity: Math.random() > 0.4,
        liquidityAmount: Math.random() > 0.4 ? Math.floor(Math.random() * 50000) : 0,
        initialPrice: Math.random() * 0.001,
        socialLinks: {
          twitter: Math.random() > 0.6 ? `https://twitter.com/newtoken${i + 1}` : null,
          telegram: Math.random() > 0.8 ? `https://t.me/newtoken${i + 1}` : null,
          website: Math.random() > 0.7 ? `https://newtoken${i + 1}.com` : null
        },
        logoUrl: `https://ui-avatars.com/api/?name=NEW${i + 1}&background=random&color=fff&size=128`,
        isVerified: status === 'verified',
        riskScore: Math.floor(Math.random() * 100),
        tags: generateTags()
      },
      activity: {
        holders: Math.floor(Math.random() * 1000) + 10,
        transactions24h: Math.floor(Math.random() * 500),
        volume24h: Math.floor(Math.random() * 25000),
        priceChange1h: (Math.random() - 0.5) * 50,
        trendingScore: Math.floor(Math.random() * 100)
      },
      flags: {
        hasRugPullRisk: Math.random() > 0.9,
        hasLowLiquidity: Math.random() > 0.7,
        unverifiedContract: Math.random() > 0.8,
        suspiciousActivity: Math.random() > 0.95
      }
    });
  }
  
  // Sort by discovery time (most recent first)
  return tokens.sort((a, b) => new Date(b.discoveredAt).getTime() - new Date(a.discoveredAt).getTime());
}

function generateRandomAddress(chain: string): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  
  if (chain === 'solana') {
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  } else {
    result = '0x';
    const hexChars = '0123456789abcdef';
    for (let i = 0; i < 40; i++) {
      result += hexChars.charAt(Math.floor(Math.random() * hexChars.length));
    }
  }
  
  return result;
}

function generateTags(): string[] {
  const allTags = ['meme', 'defi', 'gaming', 'nft', 'dao', 'ai', 'web3', 'metaverse', 'yield-farming', 'staking'];
  const numTags = Math.floor(Math.random() * 3) + 1;
  const selectedTags = [];
  
  for (let i = 0; i < numTags; i++) {
    const randomTag = allTags[Math.floor(Math.random() * allTags.length)];
    if (!selectedTags.includes(randomTag)) {
      selectedTags.push(randomTag);
    }
  }
  
  return selectedTags;
}