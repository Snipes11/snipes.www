import { Connection, PublicKey } from "@solana/web3.js";

// SPL Token Program ID (constant)
const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");

export interface TokenAccount {
  mint: string;
  balance: number;
  decimals: number;
  uiAmount: number;
}

export interface TokenMetadata {
  symbol: string;
  name: string;
  logoURI?: string;
  coinGeckoId?: string;
}

export interface WalletHolding {
  mint: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  uiAmount: number;
  logoURI?: string;
  coinGeckoId?: string;
}

/**
 * WalletScanService - Scans Solana wallets for SPL token holdings
 * 
 * This service:
 * 1. Fetches all token accounts from a connected wallet
 * 2. Enriches token data with metadata from Jupiter/CoinGecko
 * 3. Returns formatted holdings for portfolio display
 */
export class WalletScanService {
  private connection: Connection;
  private tokenListCache: Map<string, TokenMetadata> = new Map();
  private jupiterTokenList: any[] = [];

  constructor(rpcUrl?: string) {
    const endpoint = rpcUrl || process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
    this.connection = new Connection(endpoint, "confirmed");
  }

  /**
   * Load Jupiter token list for metadata
   */
  async loadJupiterTokenList() {
    if (this.jupiterTokenList.length > 0) return;
    
    try {
      const response = await fetch("https://token.jup.ag/all");
      this.jupiterTokenList = await response.json();
      
      // Build cache
      this.jupiterTokenList.forEach(token => {
        this.tokenListCache.set(token.address, {
          symbol: token.symbol,
          name: token.name,
          logoURI: token.logoURI,
          coinGeckoId: token.extensions?.coingeckoId,
        });
      });
      
      console.log(`✅ Loaded ${this.jupiterTokenList.length} tokens from Jupiter`);
    } catch (error) {
      console.error("Failed to load Jupiter token list:", error);
    }
  }

  /**
   * Scan a wallet for all SPL token holdings
   * @param walletAddress - The wallet public key as string
   * @returns Array of token holdings with metadata
   */
  async scanWallet(walletAddress: string): Promise<WalletHolding[]> {
    try {
      const publicKey = new PublicKey(walletAddress);
      
      // Load token list if not already loaded
      await this.loadJupiterTokenList();

      // Fetch all token accounts owned by this wallet
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        publicKey,
        { programId: TOKEN_PROGRAM_ID }
      );

      const holdings: WalletHolding[] = [];

      for (const { account } of tokenAccounts.value) {
        const parsedInfo = account.data.parsed.info;
        const mint = parsedInfo.mint;
        const tokenAmount = parsedInfo.tokenAmount;
        
        // Skip tokens with zero balance
        if (tokenAmount.uiAmount === 0 || tokenAmount.uiAmount === null) {
          continue;
        }

        // Get token metadata from cache
        const metadata = this.tokenListCache.get(mint);

        holdings.push({
          mint,
          symbol: metadata?.symbol || mint.slice(0, 6),
          name: metadata?.name || "Unknown Token",
          balance: parseInt(tokenAmount.amount),
          decimals: tokenAmount.decimals,
          uiAmount: tokenAmount.uiAmount,
          logoURI: metadata?.logoURI,
          coinGeckoId: metadata?.coinGeckoId,
        });
      }

      // Sort by balance (largest first)
      holdings.sort((a, b) => b.uiAmount - a.uiAmount);

      console.log(`✅ Found ${holdings.length} token holdings in wallet ${walletAddress.slice(0, 6)}...`);
      
      return holdings;
    } catch (error) {
      console.error("Error scanning wallet:", error);
      throw error;
    }
  }

  /**
   * Get SOL balance for a wallet
   */
  async getSolBalance(walletAddress: string): Promise<number> {
    try {
      const publicKey = new PublicKey(walletAddress);
      const balance = await this.connection.getBalance(publicKey);
      return balance / 1e9; // Convert lamports to SOL
    } catch (error) {
      console.error("Error fetching SOL balance:", error);
      return 0;
    }
  }

  /**
   * Enrich holdings with price data from CoinGecko
   */
  async enrichWithPrices(holdings: WalletHolding[]): Promise<Array<WalletHolding & { currentPrice?: number; priceChange24h?: number }>> {
    // Get all CoinGecko IDs
    const coinGeckoIds = holdings
      .map(h => h.coinGeckoId)
      .filter((id): id is string => !!id);

    if (coinGeckoIds.length === 0) {
      return holdings;
    }

    try {
      const ids = coinGeckoIds.join(",");
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
      );
      const priceData = await response.json();

      return holdings.map(holding => ({
        ...holding,
        currentPrice: holding.coinGeckoId ? priceData[holding.coinGeckoId]?.usd : undefined,
        priceChange24h: holding.coinGeckoId ? priceData[holding.coinGeckoId]?.usd_24h_change : undefined,
      }));
    } catch (error) {
      console.error("Error fetching prices:", error);
      return holdings;
    }
  }
}

// Singleton instance
let walletScanServiceInstance: WalletScanService | null = null;

export function getWalletScanService(): WalletScanService {
  if (!walletScanServiceInstance) {
    walletScanServiceInstance = new WalletScanService();
  }
  return walletScanServiceInstance;
}
