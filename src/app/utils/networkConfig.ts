// Network Configuration
// This file helps you easily toggle between devnet/testnet and mainnet

export type NetworkMode = 'devnet' | 'mainnet';

// Get network mode from environment variable or default to devnet
export const NETWORK_MODE: NetworkMode = 
  (process.env.NEXT_PUBLIC_NETWORK_MODE as NetworkMode) || 'devnet';

// Check if we're in devnet mode
export const IS_DEVNET = NETWORK_MODE === 'devnet';

// Solana Configuration
export const SOLANA_NETWORK = IS_DEVNET ? 'devnet' : 'mainnet-beta';
export const SOLANA_WALLET_ADDRESS = IS_DEVNET
  ? process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET
  : process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_MAINNET;

// Ethereum Configuration
export const ETH_NETWORK = IS_DEVNET ? 'sepolia' : 'mainnet';
export const ETH_WALLET_ADDRESS = IS_DEVNET
  ? process.env.NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_DEVNET
  : process.env.NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_MAINNET;

// BSC Configuration
export const BSC_NETWORK = IS_DEVNET ? 'bsc-testnet' : 'bsc';
export const BSC_WALLET_ADDRESS = IS_DEVNET
  ? process.env.NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_DEVNET
  : process.env.NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_MAINNET;

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 
  (IS_DEVNET ? 'http://localhost:3001' : 'https://api.tickerbooster.com');

// Configuration will be logged by ConfigValidator component in development mode

// Helper function to get wallet address for any chain
export function getWalletAddress(chain: 'solana' | 'ethereum' | 'bsc'): string | undefined {
  switch (chain) {
    case 'solana':
      return SOLANA_WALLET_ADDRESS;
    case 'ethereum':
      return ETH_WALLET_ADDRESS;
    case 'bsc':
      return BSC_WALLET_ADDRESS;
    default:
      return undefined;
  }
}

// Helper function to validate wallet addresses are configured
export function validateWalletConfig(): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  
  if (!SOLANA_WALLET_ADDRESS) missing.push('Solana');
  if (!ETH_WALLET_ADDRESS) missing.push('Ethereum');
  if (!BSC_WALLET_ADDRESS) missing.push('BSC');
  
  return {
    valid: missing.length === 0,
    missing
  };
}
