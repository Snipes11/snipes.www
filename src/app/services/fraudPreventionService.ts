import axios from "axios";
import { Ticker } from "@/app/interface/TickerInterface";

export interface RiskScore {
  overall: number; // 0-100 (0 = safe, 100 = extremely risky)
  contractRisk: number;
  liquidityRisk: number;
  distributionRisk: number;
  behaviorRisk: number;
  socialRisk: number;
  flags: RiskFlag[];
}

export interface RiskFlag {
  type: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  message: string;
  impact: number; // Risk score impact
}

export interface TokenSecurityData {
  contractAddress: string;
  isRenounced: boolean;
  isProxy: boolean;
  hasTimelock: boolean;
  liquidityLocked: boolean;
  liquidityLockUntil?: Date;
  honeypotStatus: 'SAFE' | 'WARNING' | 'HONEYPOT';
  canSellToken: boolean;
  topHolders: Array<{
    address: string;
    percentage: number;
  }>;
  creatorHolding: number;
  totalSupply: string;
  burnedTokens: number;
  rugPullHistory: boolean;
}

export interface SocialVerification {
  hasWebsite: boolean;
  hasTwitter: boolean;
  hasTelegram: boolean;
  hasDiscord: boolean;
  verifiedSocials: boolean;
  doxxedTeam: boolean;
  communityScore: number;
}

export class FraudPreventionService {
  
  /**
   * Main function to assess token risk
   */
  static async assessTokenRisk(
    ticker: Ticker,
    additionalData?: any
  ): Promise<RiskScore> {
    console.log(`🔍 Assessing risk for ${ticker.base_token?.symbol} (${ticker.token_address})`);
    
    const flags: RiskFlag[] = [];
    
    // Get security data from multiple sources
    const securityData = await this.getTokenSecurityData(ticker);
    const socialData = await this.getSocialVerification(ticker);
    const behaviorData = this.analyzeTradingBehavior(ticker);
    
    // Calculate individual risk scores
    const contractRisk = this.assessContractRisk(securityData, flags);
    const liquidityRisk = this.assessLiquidityRisk(securityData, ticker, flags);
    const distributionRisk = this.assessDistributionRisk(securityData, flags);
    const behaviorRisk = this.assessBehaviorRisk(behaviorData, ticker, flags);
    const socialRisk = this.assessSocialRisk(socialData, flags);
    
    // Calculate overall risk score (weighted average)
    const weights = {
      contract: 0.30,    // 30% - Smart contract risks
      liquidity: 0.25,   // 25% - Liquidity risks
      distribution: 0.20, // 20% - Token distribution
      behavior: 0.15,    // 15% - Trading behavior
      social: 0.10       // 10% - Social verification
    };
    
    const overall = Math.min(100, Math.round(
      (contractRisk * weights.contract) +
      (liquidityRisk * weights.liquidity) +
      (distributionRisk * weights.distribution) +
      (behaviorRisk * weights.behavior) +
      (socialRisk * weights.social)
    ));

    const riskScore: RiskScore = {
      overall,
      contractRisk,
      liquidityRisk,
      distributionRisk,
      behaviorRisk,
      socialRisk,
      flags: flags.sort((a, b) => b.impact - a.impact) // Sort by impact
    };

    console.log(`📊 Risk Assessment Complete: ${overall}/100 risk (${flags.length} flags)`);
    
    return riskScore;
  }

  /**
   * Get comprehensive token security data
   */
  private static async getTokenSecurityData(ticker: Ticker): Promise<TokenSecurityData | null> {
    try {
      // For Solana tokens, use specialized security APIs
      if (ticker.chain_id?.toLowerCase() === 'solana') {
        return await this.getSolanaTokenSecurity(ticker.token_address);
      }
      
      // For EVM chains, use different security APIs
      return await this.getEvmTokenSecurity(ticker.token_address, ticker.chain_id);
      
    } catch (error) {
      console.error('Error fetching security data:', error);
      return null;
    }
  }

  /**
   * Solana-specific security checks
   */
  private static async getSolanaTokenSecurity(tokenAddress: string): Promise<TokenSecurityData | null> {
    try {
      // This would integrate with services like:
      // - Rugcheck.xyz API
      // - SolScan API
      // - Solana token analyzer services
      
      // Placeholder implementation - replace with real API calls
      const mockData: TokenSecurityData = {
        contractAddress: tokenAddress,
        isRenounced: false, // Check if mint authority is renounced
        isProxy: false,
        hasTimelock: false,
        liquidityLocked: false,
        honeypotStatus: 'SAFE',
        canSellToken: true,
        topHolders: [],
        creatorHolding: 0,
        totalSupply: '1000000000',
        burnedTokens: 0,
        rugPullHistory: false
      };

      return mockData;
    } catch (error) {
      console.error('Solana security check failed:', error);
      return null;
    }
  }

  /**
   * EVM chain security checks
   */
  private static async getEvmTokenSecurity(tokenAddress: string, chainId: string): Promise<TokenSecurityData | null> {
    try {
      // This would integrate with services like:
      // - GoPlus Security API
      // - Honeypot.is API
      // - Token sniffer APIs
      
      // Placeholder implementation
      const mockData: TokenSecurityData = {
        contractAddress: tokenAddress,
        isRenounced: false,
        isProxy: false,
        hasTimelock: false,
        liquidityLocked: false,
        honeypotStatus: 'SAFE',
        canSellToken: true,
        topHolders: [],
        creatorHolding: 0,
        totalSupply: '1000000000',
        burnedTokens: 0,
        rugPullHistory: false
      };

      return mockData;
    } catch (error) {
      console.error('EVM security check failed:', error);
      return null;
    }
  }

  /**
   * Get social verification data
   */
  private static async getSocialVerification(ticker: Ticker): Promise<SocialVerification> {
    const info = ticker.info;
    const socials = info?.socials || [];
    const websites = info?.websites || [];
    
    return {
      hasWebsite: websites.length > 0,
      hasTwitter: socials.some(s => s.type?.toLowerCase().includes('twitter')),
      hasTelegram: socials.some(s => s.type?.toLowerCase().includes('telegram')),
      hasDiscord: socials.some(s => s.type?.toLowerCase().includes('discord')),
      verifiedSocials: false, // TODO: Implement verification
      doxxedTeam: false, // TODO: Implement team verification
      communityScore: 0 // TODO: Calculate from engagement metrics
    };
  }

  /**
   * Analyze trading behavior patterns
   */
  private static analyzeTradingBehavior(ticker: Ticker) {
    const volume24h = ticker.volume?.h24 || 0;
    const transactions24h = (ticker.txns?.h24?.buys || 0) + (ticker.txns?.h24?.sells || 0);
    const priceChange24h = ticker.price_change?.h24 || 0;
    const liquidity = ticker.liquidity?.usd || 0;
    
    return {
      volume24h,
      transactions24h,
      priceChange24h,
      liquidity,
      avgTransactionSize: transactions24h > 0 ? volume24h / transactions24h : 0,
      priceVolatility: Math.abs(priceChange24h),
      liquidityRatio: volume24h > 0 ? liquidity / volume24h : 0
    };
  }

  /**
   * Assess smart contract security risks
   */
  private static assessContractRisk(securityData: TokenSecurityData | null, flags: RiskFlag[]): number {
    if (!securityData) {
      flags.push({
        type: 'MEDIUM',
        category: 'Contract',
        message: 'Unable to verify contract security',
        impact: 30
      });
      return 30;
    }

    let risk = 0;

    // Check if contract is renounced
    if (!securityData.isRenounced) {
      flags.push({
        type: 'HIGH',
        category: 'Contract',
        message: 'Contract ownership not renounced - owner can modify token',
        impact: 40
      });
      risk += 40;
    }

    // Check for proxy contracts (upgradeable)
    if (securityData.isProxy) {
      flags.push({
        type: 'HIGH',
        category: 'Contract',
        message: 'Upgradeable contract - code can be changed',
        impact: 35
      });
      risk += 35;
    }

    // Check honeypot status
    if (securityData.honeypotStatus === 'HONEYPOT') {
      flags.push({
        type: 'CRITICAL',
        category: 'Contract',
        message: 'Token identified as honeypot - cannot sell',
        impact: 90
      });
      risk += 90;
    } else if (securityData.honeypotStatus === 'WARNING') {
      flags.push({
        type: 'HIGH',
        category: 'Contract',
        message: 'Potential honeypot characteristics detected',
        impact: 50
      });
      risk += 50;
    }

    // Check if tokens can be sold
    if (!securityData.canSellToken) {
      flags.push({
        type: 'CRITICAL',
        category: 'Contract',
        message: 'Tokens cannot be sold - likely honeypot',
        impact: 95
      });
      risk += 95;
    }

    return Math.min(100, risk);
  }

  /**
   * Assess liquidity-related risks
   */
  private static assessLiquidityRisk(
    securityData: TokenSecurityData | null, 
    ticker: Ticker, 
    flags: RiskFlag[]
  ): number {
    let risk = 0;
    const liquidity = ticker.liquidity?.usd || 0;
    const volume24h = ticker.volume?.h24 || 0;

    // Low liquidity risk
    if (liquidity < 10000) {
      flags.push({
        type: 'HIGH',
        category: 'Liquidity',
        message: `Very low liquidity ($${liquidity.toLocaleString()}) - high slippage risk`,
        impact: 60
      });
      risk += 60;
    } else if (liquidity < 50000) {
      flags.push({
        type: 'MEDIUM',
        category: 'Liquidity',
        message: `Low liquidity ($${liquidity.toLocaleString()}) - moderate slippage risk`,
        impact: 30
      });
      risk += 30;
    }

    // Check if liquidity is locked
    if (securityData && !securityData.liquidityLocked) {
      flags.push({
        type: 'CRITICAL',
        category: 'Liquidity',
        message: 'Liquidity not locked - can be removed anytime (rug pull risk)',
        impact: 80
      });
      risk += 80;
    } else if (securityData?.liquidityLockUntil) {
      const lockEnd = new Date(securityData.liquidityLockUntil);
      const now = new Date();
      const daysUntilUnlock = Math.ceil((lockEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilUnlock < 30) {
        flags.push({
          type: 'HIGH',
          category: 'Liquidity',
          message: `Liquidity lock expires in ${daysUntilUnlock} days`,
          impact: 40
        });
        risk += 40;
      } else if (daysUntilUnlock < 90) {
        flags.push({
          type: 'MEDIUM',
          category: 'Liquidity',
          message: `Liquidity lock expires in ${daysUntilUnlock} days`,
          impact: 20
        });
        risk += 20;
      }
    }

    // High volume vs liquidity ratio (potential manipulation)
    const liquidityRatio = liquidity > 0 ? volume24h / liquidity : 0;
    if (liquidityRatio > 5) {
      flags.push({
        type: 'MEDIUM',
        category: 'Liquidity',
        message: `Unusually high volume/liquidity ratio (${liquidityRatio.toFixed(1)}x) - potential manipulation`,
        impact: 25
      });
      risk += 25;
    }

    return Math.min(100, risk);
  }

  /**
   * Assess token distribution risks
   */
  private static assessDistributionRisk(securityData: TokenSecurityData | null, flags: RiskFlag[]): number {
    if (!securityData) return 20;

    let risk = 0;

    // Check creator holding percentage
    if (securityData.creatorHolding > 20) {
      flags.push({
        type: 'CRITICAL',
        category: 'Distribution',
        message: `Creator holds ${securityData.creatorHolding}% of tokens - extreme dump risk`,
        impact: 70
      });
      risk += 70;
    } else if (securityData.creatorHolding > 10) {
      flags.push({
        type: 'HIGH',
        category: 'Distribution',
        message: `Creator holds ${securityData.creatorHolding}% of tokens - high dump risk`,
        impact: 40
      });
      risk += 40;
    }

    // Check top holder concentration
    const topHoldersTotal = securityData.topHolders.slice(0, 10).reduce(
      (sum, holder) => sum + holder.percentage, 0
    );
    
    if (topHoldersTotal > 50) {
      flags.push({
        type: 'HIGH',
        category: 'Distribution',
        message: `Top 10 holders control ${topHoldersTotal.toFixed(1)}% of supply - manipulation risk`,
        impact: 45
      });
      risk += 45;
    } else if (topHoldersTotal > 30) {
      flags.push({
        type: 'MEDIUM',
        category: 'Distribution',
        message: `Top 10 holders control ${topHoldersTotal.toFixed(1)}% of supply`,
        impact: 25
      });
      risk += 25;
    }

    // Check for single massive holders
    const maxHolding = Math.max(...securityData.topHolders.map(h => h.percentage));
    if (maxHolding > 15) {
      flags.push({
        type: 'HIGH',
        category: 'Distribution',
        message: `Single address holds ${maxHolding.toFixed(1)}% of supply - whale dump risk`,
        impact: 35
      });
      risk += 35;
    }

    return Math.min(100, risk);
  }

  /**
   * Assess trading behavior risks
   */
  private static assessBehaviorRisk(behaviorData: any, ticker: Ticker, flags: RiskFlag[]): number {
    let risk = 0;

    // Check age of token
    if (ticker.pair_created_at) {
      const createdAt = new Date(ticker.pair_created_at);
      const now = new Date();
      const ageInDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
      
      if (ageInDays < 1) {
        flags.push({
          type: 'HIGH',
          category: 'Behavior',
          message: `Brand new token (${ageInDays.toFixed(1)} days old) - extreme caution`,
          impact: 50
        });
        risk += 50;
      } else if (ageInDays < 7) {
        flags.push({
          type: 'MEDIUM',
          category: 'Behavior',
          message: `Very new token (${ageInDays.toFixed(1)} days old)`,
          impact: 30
        });
        risk += 30;
      } else if (ageInDays < 30) {
        flags.push({
          type: 'LOW',
          category: 'Behavior',
          message: `New token (${ageInDays.toFixed(1)} days old)`,
          impact: 15
        });
        risk += 15;
      }
    }

    // Check for extreme volatility
    if (behaviorData.priceVolatility > 50) {
      flags.push({
        type: 'HIGH',
        category: 'Behavior',
        message: `Extreme volatility (${behaviorData.priceVolatility.toFixed(1)}% in 24h)`,
        impact: 40
      });
      risk += 40;
    } else if (behaviorData.priceVolatility > 25) {
      flags.push({
        type: 'MEDIUM',
        category: 'Behavior',
        message: `High volatility (${behaviorData.priceVolatility.toFixed(1)}% in 24h)`,
        impact: 20
      });
      risk += 20;
    }

    // Check transaction patterns
    if (behaviorData.transactions24h < 10) {
      flags.push({
        type: 'MEDIUM',
        category: 'Behavior',
        message: `Very low trading activity (${behaviorData.transactions24h} transactions in 24h)`,
        impact: 25
      });
      risk += 25;
    }

    // Check average transaction size (potential wash trading)
    if (behaviorData.avgTransactionSize > 10000) {
      flags.push({
        type: 'MEDIUM',
        category: 'Behavior',
        message: `Large average transaction size ($${behaviorData.avgTransactionSize.toLocaleString()}) - potential wash trading`,
        impact: 20
      });
      risk += 20;
    }

    return Math.min(100, risk);
  }

  /**
   * Assess social verification risks
   */
  private static assessSocialRisk(socialData: SocialVerification, flags: RiskFlag[]): number {
    let risk = 0;

    // No website
    if (!socialData.hasWebsite) {
      flags.push({
        type: 'MEDIUM',
        category: 'Social',
        message: 'No official website found',
        impact: 25
      });
      risk += 25;
    }

    // No social media presence
    const socialCount = [
      socialData.hasTwitter,
      socialData.hasTelegram,
      socialData.hasDiscord
    ].filter(Boolean).length;

    if (socialCount === 0) {
      flags.push({
        type: 'HIGH',
        category: 'Social',
        message: 'No social media presence found',
        impact: 40
      });
      risk += 40;
    } else if (socialCount === 1) {
      flags.push({
        type: 'MEDIUM',
        category: 'Social',
        message: 'Limited social media presence',
        impact: 20
      });
      risk += 20;
    }

    // Team not doxxed
    if (!socialData.doxxedTeam) {
      flags.push({
        type: 'MEDIUM',
        category: 'Social',
        message: 'Anonymous team - no doxxed developers',
        impact: 30
      });
      risk += 30;
    }

    return Math.min(100, risk);
  }

  /**
   * Check if token should be blocked from trending
   */
  static shouldBlockFromTrending(riskScore: RiskScore): {
    blocked: boolean;
    reason: string;
    warningLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  } {
    // Critical flags block immediately
    const criticalFlags = riskScore.flags.filter(f => f.type === 'CRITICAL');
    if (criticalFlags.length > 0) {
      return {
        blocked: true,
        reason: `Critical security issue: ${criticalFlags[0].message}`,
        warningLevel: 'CRITICAL'
      };
    }

    // Very high risk score blocks
    if (riskScore.overall >= 80) {
      return {
        blocked: true,
        reason: `Extremely high risk score (${riskScore.overall}/100)`,
        warningLevel: 'CRITICAL'
      };
    }

    // High risk gets warning
    if (riskScore.overall >= 60) {
      return {
        blocked: false,
        reason: `High risk token (${riskScore.overall}/100)`,
        warningLevel: 'HIGH'
      };
    }

    // Medium risk gets warning
    if (riskScore.overall >= 40) {
      return {
        blocked: false,
        reason: `Moderate risk token (${riskScore.overall}/100)`,
        warningLevel: 'MEDIUM'
      };
    }

    // Low risk gets minor warning
    if (riskScore.overall >= 20) {
      return {
        blocked: false,
        reason: `Some risk factors detected (${riskScore.overall}/100)`,
        warningLevel: 'LOW'
      };
    }

    return {
      blocked: false,
      reason: 'Token appears safe',
      warningLevel: 'NONE'
    };
  }

  /**
   * Get risk level color and icon
   */
  static getRiskDisplay(riskScore: number): {
    level: string;
    color: string;
    icon: string;
    bgColor: string;
  } {
    if (riskScore >= 80) {
      return { 
        level: 'CRITICAL', 
        color: 'text-red-600', 
        icon: '🚨', 
        bgColor: 'bg-red-100 border-red-500' 
      };
    } else if (riskScore >= 60) {
      return { 
        level: 'HIGH', 
        color: 'text-red-500', 
        icon: '⚠️', 
        bgColor: 'bg-red-50 border-red-400' 
      };
    } else if (riskScore >= 40) {
      return { 
        level: 'MEDIUM', 
        color: 'text-yellow-600', 
        icon: '⚡', 
        bgColor: 'bg-yellow-50 border-yellow-400' 
      };
    } else if (riskScore >= 20) {
      return { 
        level: 'LOW', 
        color: 'text-yellow-500', 
        icon: '👀', 
        bgColor: 'bg-yellow-25 border-yellow-300' 
      };
    } else {
      return { 
        level: 'SAFE', 
        color: 'text-green-600', 
        icon: '✅', 
        bgColor: 'bg-green-50 border-green-400' 
      };
    }
  }
}

export default FraudPreventionService;