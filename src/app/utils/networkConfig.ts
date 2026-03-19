// Network Configuration — MAINNET
export type NetworkMode = 'mainnet';

export const NETWORK_MODE: NetworkMode = 'mainnet';

// Always mainnet
export const IS_DEVNET = false;

// Solana Configuration
export const SOLANA_NETWORK = 'mainnet-beta';
export const SOLANA_WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_MAINNET;

// Ethereum Configuration
export const ETH_NETWORK = 'mainnet';
export const ETH_WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_MAINNET;

// BSC Configuration
export const BSC_NETWORK = 'bsc';
export const BSC_WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_MAINNET;

// BASE Configuration
export const BASE_NETWORK = 'base';
export const BASE_WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_BASE_SECRET_KEY_MAINNET;

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.tickerbooster.com';

// Configuration will be logged by ConfigValidator component in development mode

// Helper function to get wallet address for any chain
export function getWalletAddress(chain: 'solana' | 'ethereum' | 'bsc' | 'base'): string | undefined {
  switch (chain) {
    case 'solana':
      return SOLANA_WALLET_ADDRESS;
    case 'ethereum':
      return ETH_WALLET_ADDRESS;
    case 'bsc':
      return BSC_WALLET_ADDRESS;
    case 'base':
      return BASE_WALLET_ADDRESS;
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
  if (!BASE_WALLET_ADDRESS) missing.push('BASE');
  
  return {
    valid: missing.length === 0,
    missing
  };
}
