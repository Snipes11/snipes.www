import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tokenId = params.id;
    
    // Mock detailed token data - in production this would fetch from database
    const tokenDetails = generateTokenDetails(tokenId);
    
    if (!tokenDetails) {
      return NextResponse.json(
        { error: "Token not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(tokenDetails, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching token details:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch token details" },
      { status: 500 }
    );
  }
}

function generateTokenDetails(tokenId: string) {
  const chains = ['solana', 'ethereum', 'bsc'];
  const chain = chains[Math.floor(Math.random() * chains.length)];
  const isVerified = Math.random() > 0.7;
  
  return {
    id: tokenId,
    name: `Token ${tokenId}`,
    symbol: `TOK${tokenId.slice(-4)}`,
    address: generateRandomAddress(chain),
    chain: chain,
    status: isVerified ? 'verified' : 'active',
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    discoveredAt: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
    
    // Detailed metadata
    metadata: {
      description: `Detailed information about Token ${tokenId}`,
      longDescription: `This is a comprehensive description of Token ${tokenId}. It was discovered through our real-time token discovery system and has been analyzed for various risk factors and opportunities.`,
      totalSupply: Math.floor(Math.random() * 1000000000).toString(),
      circulatingSupply: Math.floor(Math.random() * 500000000).toString(),
      decimals: chain === 'solana' ? 9 : 18,
      
      // Contract information
      contract: {
        creator: generateRandomAddress(chain),
        deployer: generateRandomAddress(chain),
        deployedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        verified: isVerified,
        sourceCode: isVerified,
        auditStatus: isVerified ? 'audited' : 'unaudited'
      },
      
      // Social and marketing
      socialLinks: {
        twitter: Math.random() > 0.4 ? `https://twitter.com/token${tokenId}` : null,
        telegram: Math.random() > 0.6 ? `https://t.me/token${tokenId}` : null,
        discord: Math.random() > 0.8 ? `https://discord.gg/token${tokenId}` : null,
        website: Math.random() > 0.5 ? `https://token${tokenId}.com` : null,
        github: Math.random() > 0.9 ? `https://github.com/token${tokenId}` : null
      },
      
      // Visual assets
      logoUrl: `https://ui-avatars.com/api/?name=TOK${tokenId.slice(-4)}&background=random&color=fff&size=256`,
      bannerUrl: Math.random() > 0.7 ? `https://picsum.photos/800/200?random=${tokenId}` : null,
      
      // Token classification
      tags: generateDetailedTags(),
      category: getCategoryFromTags(),
      
      // Risk assessment
      riskAssessment: {
        overallScore: Math.floor(Math.random() * 100),
        liquidityRisk: Math.floor(Math.random() * 100),
        rugPullRisk: Math.floor(Math.random() * 100),
        marketManipulationRisk: Math.floor(Math.random() * 100),
        contractRisk: Math.floor(Math.random() * 100),
        lastUpdated: new Date().toISOString()
      }
    },
    
    // Market data
    marketData: {
      currentPrice: Math.random() * 10,
      priceChange: {
        '1h': (Math.random() - 0.5) * 20,
        '24h': (Math.random() - 0.5) * 50,
        '7d': (Math.random() - 0.5) * 100
      },
      volume: {
        '24h': Math.floor(Math.random() * 100000),
        '7d': Math.floor(Math.random() * 500000),
        '30d': Math.floor(Math.random() * 2000000)
      },
      marketCap: Math.floor(Math.random() * 10000000),
      fullyDilutedValuation: Math.floor(Math.random() * 15000000),
      
      // Liquidity information
      liquidity: {
        totalLocked: Math.floor(Math.random() * 500000),
        pools: generateLiquidityPools(chain),
        lockedPercentage: Math.floor(Math.random() * 100)
      }
    },
    
    // Community and activity
    community: {
      holders: Math.floor(Math.random() * 10000) + 100,
      uniqueTransactions24h: Math.floor(Math.random() * 1000),
      activeTraders24h: Math.floor(Math.random() * 500),
      socialEngagement: {
        twitterFollowers: Math.floor(Math.random() * 50000),
        telegramMembers: Math.floor(Math.random() * 10000),
        discordMembers: Math.floor(Math.random() * 5000)
      }
    },
    
    // Trading pairs and exchanges
    tradingPairs: generateTradingPairs(chain),
    
    // Discovery information
    discovery: {
      source: 'realtime-stream',
      method: 'grpc',
      confidence: Math.floor(Math.random() * 40) + 60, // 60-100%
      duplicateChecked: true,
      socialVerified: isVerified,
      processingTime: Math.floor(Math.random() * 5000) + 1000, // ms
    },
    
    // Trending and popularity
    trending: {
      score: Math.floor(Math.random() * 100),
      rank: Math.floor(Math.random() * 1000) + 1,
      mentions24h: Math.floor(Math.random() * 200),
      searchVolume: Math.floor(Math.random() * 1000),
      socialSentiment: (Math.random() - 0.5) * 2 // -1 to 1
    },
    
    // Timestamps
    timestamps: {
      created: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      discovered: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      lastUpdated: new Date().toISOString(),
      lastVerified: isVerified ? new Date().toISOString() : null
    }
  };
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

function generateDetailedTags(): string[] {
  const allTags = [
    'meme', 'defi', 'gaming', 'nft', 'dao', 'ai', 'web3', 'metaverse', 
    'yield-farming', 'staking', 'governance', 'privacy', 'oracle', 
    'layer2', 'cross-chain', 'synthetic', 'insurance', 'prediction-market'
  ];
  const numTags = Math.floor(Math.random() * 4) + 2; // 2-5 tags
  const selectedTags = [];
  
  for (let i = 0; i < numTags; i++) {
    const randomTag = allTags[Math.floor(Math.random() * allTags.length)];
    if (!selectedTags.includes(randomTag)) {
      selectedTags.push(randomTag);
    }
  }
  
  return selectedTags;
}

function getCategoryFromTags(): string {
  const categories = ['DeFi', 'Gaming', 'NFT', 'Meme', 'Infrastructure', 'DAO', 'AI/ML'];
  return categories[Math.floor(Math.random() * categories.length)];
}

function generateLiquidityPools(chain: string) {
  const pools = [];
  const numPools = Math.floor(Math.random() * 3) + 1; // 1-3 pools
  
  const dexes = {
    solana: ['Raydium', 'Orca', 'Jupiter'],
    ethereum: ['Uniswap V3', 'Uniswap V2', 'SushiSwap'],
    bsc: ['PancakeSwap', 'BiSwap', 'ApeSwap']
  };
  
  const chainDexes = dexes[chain as keyof typeof dexes] || dexes.solana;
  
  for (let i = 0; i < numPools; i++) {
    pools.push({
      dex: chainDexes[i % chainDexes.length],
      pairAddress: generateRandomAddress(chain),
      liquidity: Math.floor(Math.random() * 200000),
      fee: chain === 'solana' ? 0.25 : (Math.random() > 0.5 ? 0.3 : 1.0),
      volume24h: Math.floor(Math.random() * 50000)
    });
  }
  
  return pools;
}

function generateTradingPairs(chain: string) {
  const pairs = [];
  const baseCurrencies = {
    solana: ['SOL', 'USDC', 'USDT'],
    ethereum: ['ETH', 'USDC', 'USDT', 'DAI'],
    bsc: ['BNB', 'BUSD', 'USDT']
  };
  
  const chainCurrencies = baseCurrencies[chain as keyof typeof baseCurrencies] || baseCurrencies.solana;
  
  chainCurrencies.forEach(currency => {
    pairs.push({
      pair: `TOK/${currency}`,
      price: Math.random() * 10,
      volume24h: Math.floor(Math.random() * 25000),
      priceChange24h: (Math.random() - 0.5) * 30
    });
  });
  
  return pairs;
}