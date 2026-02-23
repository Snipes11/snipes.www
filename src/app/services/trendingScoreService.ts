import { Ticker } from "@/app/interface/TickerInterface";

export interface TrendingScore {
  overall: number;
  volumeScore: number;
  transactionScore: number;
  momentumScore: number;
  tradersScore: number;
  engagementScore: number;
  boostMultiplier: number;
}

export interface TrendingMetrics {
  volume24h: number;
  transactions24h: number;
  priceChange24h: number;
  priceChange1h: number;
  volatility: number;
  estimatedTraders: number;
  engagement: number;
  isBoosted: boolean;
}

export class TrendingScoreService {
  
  /**
   * Calculate comprehensive trending score for a ticker
   */
  static calculateTrendingScore(ticker: Ticker, engagement?: number): TrendingScore {
    const metrics = this.extractMetrics(ticker, engagement);
    
    // Calculate individual scores (0-100 scale)
    const volumeScore = this.calculateVolumeScore(metrics.volume24h);
    const transactionScore = this.calculateTransactionScore(metrics.transactions24h);
    const momentumScore = this.calculateMomentumScore(
      metrics.priceChange24h, 
      metrics.priceChange1h, 
      metrics.volatility
    );
    const tradersScore = this.calculateTradersScore(metrics.estimatedTraders);
    const engagementScore = this.calculateEngagementScore(metrics.engagement);
    const boostMultiplier = metrics.isBoosted ? 1.5 : 1.0;

    // Weighted overall score calculation
    const weights = {
      volume: 0.25,      // 25% - High trading volume
      transactions: 0.20, // 20% - Number of transactions
      momentum: 0.30,     // 30% - Price movement & momentum
      traders: 0.15,      // 15% - Number of traders
      engagement: 0.10    // 10% - User engagement
    };

    const baseScore = 
      (volumeScore * weights.volume) +
      (transactionScore * weights.transactions) +
      (momentumScore * weights.momentum) +
      (tradersScore * weights.traders) +
      (engagementScore * weights.engagement);

    const overall = Math.min(100, baseScore * boostMultiplier);

    return {
      overall: Math.round(overall * 100) / 100,
      volumeScore: Math.round(volumeScore * 100) / 100,
      transactionScore: Math.round(transactionScore * 100) / 100,
      momentumScore: Math.round(momentumScore * 100) / 100,
      tradersScore: Math.round(tradersScore * 100) / 100,
      engagementScore: Math.round(engagementScore * 100) / 100,
      boostMultiplier
    };
  }

  /**
   * Extract metrics from ticker data
   */
  private static extractMetrics(ticker: Ticker, engagement = 0): TrendingMetrics {
    const volume24h = ticker.volume?.h24 || 0;
    const transactions24h = (ticker.txns?.h24?.buys || 0) + (ticker.txns?.h24?.sells || 0);
    const priceChange24h = ticker.price_change?.h24 || 0;
    const priceChange1h = ticker.price_change?.h1 || 0;
    
    // Calculate volatility as average of absolute price changes
    const volatility = Math.abs(priceChange24h) + Math.abs(priceChange1h);
    
    // Estimate unique traders based on transaction patterns
    const estimatedTraders = this.estimateTraders(ticker);
    
    // Check if token is currently boosted
    const isBoosted = ticker.boost_end_timestamp ? 
      new Date(ticker.boost_end_timestamp).getTime() > Date.now() : false;

    return {
      volume24h,
      transactions24h,
      priceChange24h,
      priceChange1h,
      volatility,
      estimatedTraders,
      engagement,
      isBoosted
    };
  }

  /**
   * Calculate volume score (0-100)
   */
  private static calculateVolumeScore(volume24h: number): number {
    if (volume24h <= 0) return 0;
    
    // Logarithmic scoring for volume (handles wide ranges better)
    const logVolume = Math.log10(volume24h);
    
    // Score brackets:
    // < $1K = 0-20
    // $1K-$10K = 20-40
    // $10K-$100K = 40-60
    // $100K-$1M = 60-80
    // > $1M = 80-100
    
    if (logVolume < 3) return Math.max(0, logVolume * 6.67); // 0-20
    if (logVolume < 4) return 20 + ((logVolume - 3) * 20); // 20-40
    if (logVolume < 5) return 40 + ((logVolume - 4) * 20); // 40-60
    if (logVolume < 6) return 60 + ((logVolume - 5) * 20); // 60-80
    return Math.min(100, 80 + ((logVolume - 6) * 10)); // 80-100
  }

  /**
   * Calculate transaction score (0-100)
   */
  private static calculateTransactionScore(transactions24h: number): number {
    if (transactions24h <= 0) return 0;
    
    // Score brackets for 24h transactions:
    // < 50 = 0-25
    // 50-200 = 25-50
    // 200-500 = 50-75
    // > 500 = 75-100
    
    if (transactions24h < 50) return (transactions24h / 50) * 25;
    if (transactions24h < 200) return 25 + (((transactions24h - 50) / 150) * 25);
    if (transactions24h < 500) return 50 + (((transactions24h - 200) / 300) * 25);
    return Math.min(100, 75 + (((transactions24h - 500) / 500) * 25));
  }

  /**
   * Calculate momentum score based on price movement and volatility (0-100)
   */
  private static calculateMomentumScore(
    priceChange24h: number, 
    priceChange1h: number, 
    volatility: number
  ): number {
    // Momentum combines positive price movement with volatility
    const momentum = Math.abs(priceChange24h) + Math.abs(priceChange1h) + (volatility * 0.5);
    
    // Higher momentum = higher score
    // > 50% combined movement = 90-100
    // > 25% combined movement = 70-90
    // > 10% combined movement = 50-70
    // > 5% combined movement = 25-50
    // < 5% combined movement = 0-25
    
    if (momentum > 50) return Math.min(100, 90 + ((momentum - 50) * 0.2));
    if (momentum > 25) return 70 + ((momentum - 25) * 0.8);
    if (momentum > 10) return 50 + ((momentum - 10) * 1.33);
    if (momentum > 5) return 25 + ((momentum - 5) * 5);
    return momentum * 5;
  }

  /**
   * Calculate traders score based on estimated unique wallets (0-100)
   */
  private static calculateTradersScore(estimatedTraders: number): number {
    if (estimatedTraders <= 0) return 0;
    
    // Score brackets for estimated traders:
    // < 10 = 0-25
    // 10-50 = 25-50
    // 50-200 = 50-75
    // > 200 = 75-100
    
    if (estimatedTraders < 10) return (estimatedTraders / 10) * 25;
    if (estimatedTraders < 50) return 25 + (((estimatedTraders - 10) / 40) * 25);
    if (estimatedTraders < 200) return 50 + (((estimatedTraders - 50) / 150) * 25);
    return Math.min(100, 75 + (((estimatedTraders - 200) / 200) * 25));
  }

  /**
   * Calculate engagement score (0-100)
   */
  private static calculateEngagementScore(engagement: number): number {
    if (engagement <= 0) return 0;
    
    // Score brackets for engagement (views, likes, etc.):
    // < 100 = 0-25
    // 100-500 = 25-50
    // 500-2000 = 50-75
    // > 2000 = 75-100
    
    if (engagement < 100) return (engagement / 100) * 25;
    if (engagement < 500) return 25 + (((engagement - 100) / 400) * 25);
    if (engagement < 2000) return 50 + (((engagement - 500) / 1500) * 25);
    return Math.min(100, 75 + (((engagement - 2000) / 2000) * 25));
  }

  /**
   * Estimate number of unique traders based on transaction patterns
   */
  private static estimateTraders(ticker: Ticker): number {
    const txns24h = ticker.txns?.h24;
    if (!txns24h) return 0;
    
    const totalTxns = (txns24h.buys || 0) + (txns24h.sells || 0);
    const volume24h = ticker.volume?.h24 || 0;
    
    if (totalTxns === 0) return 0;
    
    // Estimate traders based on average transaction size
    // Smaller avg transaction size = more unique traders
    const avgTxnSize = volume24h / totalTxns;
    
    // Heuristic: assume each trader makes 2-5 transactions on average
    // Adjust based on transaction size patterns
    let tradersMultiplier = 3; // Base assumption: 3 txns per trader
    
    if (avgTxnSize > 10000) tradersMultiplier = 1.5; // Large transactions = fewer traders
    if (avgTxnSize < 100) tradersMultiplier = 4; // Small transactions = more traders
    
    return Math.max(1, Math.round(totalTxns / tradersMultiplier));
  }

  /**
   * Get trending category based on overall score
   */
  static getTrendingCategory(score: number): {
    category: string;
    color: string;
    icon: string;
  } {
    if (score >= 80) {
      return { category: "🔥 HOT", color: "text-red-500", icon: "🔥" };
    } else if (score >= 60) {
      return { category: "📈 RISING", color: "text-orange-500", icon: "📈" };
    } else if (score >= 40) {
      return { category: "⚡ ACTIVE", color: "text-yellow-500", icon: "⚡" };
    } else if (score >= 20) {
      return { category: "👀 WATCH", color: "text-blue-500", icon: "👀" };
    } else {
      return { category: "💤 QUIET", color: "text-gray-500", icon: "💤" };
    }
  }

  /**
   * Sort tickers by trending score (highest first)
   */
  static sortByTrendingScore(
    tickers: Ticker[], 
    engagementData?: Record<string, number>
  ): Array<Ticker & { trendingScore: TrendingScore }> {
    return tickers
      .map(ticker => ({
        ...ticker,
        trendingScore: this.calculateTrendingScore(
          ticker, 
          engagementData?.[ticker.pair_address] || 0
        )
      }))
      .sort((a, b) => b.trendingScore.overall - a.trendingScore.overall);
  }
}

export default TrendingScoreService;