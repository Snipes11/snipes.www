"use client";

import { useEffect } from 'react';
import { validateWalletConfig, IS_DEVNET, NETWORK_MODE } from '../utils/networkConfig';
import { API_BASE_URL } from '../utils/apiConfig';

/**
 * ConfigValidator Component
 * Validates wallet configuration on app startup and shows warnings
 * Only runs in development mode
 */
export default function ConfigValidator() {
  useEffect(() => {
    // Always run configuration check
    console.log('\n%c🔍 Configuration Check', 'font-size: 16px; font-weight: bold; color: #5EC222');
    console.log(`Network Mode: ${NETWORK_MODE.toUpperCase()}`);
    console.log(`  Solana: ${IS_DEVNET ? 'devnet' : 'mainnet'}`);
    console.log(`  Ethereum: ${IS_DEVNET ? 'sepolia' : 'mainnet'}`);
    console.log(`  BSC: ${IS_DEVNET ? 'testnet' : 'mainnet'}`);
    console.log(`  API: ${API_BASE_URL}`);
    
    // Check chart API configuration
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const apiKey = process.env.NEXT_PUBLIC_API_KEY;
    
    if (!apiBaseUrl) {
      console.warn('\n%c⚠️ Chart API Configuration Missing', 'font-size: 14px; font-weight: bold; color: #FFA500');
      console.warn('NEXT_PUBLIC_API_BASE_URL is not configured');
      console.warn('Charts will not work without this configuration');
      console.warn('Add to .env.local: NEXT_PUBLIC_API_BASE_URL=your_api_url\n');
    } else {
      console.log('%c📈 Chart API configured', 'color: #22C55E');
    }
    
    if (!apiKey) {
      console.warn('\n%c⚠️ Chart API Key Missing', 'font-size: 14px; font-weight: bold; color: #FFA500');
      console.warn('NEXT_PUBLIC_API_KEY is not configured');
      console.warn('Chart data may be limited without authentication');
      console.warn('Add to .env.local: NEXT_PUBLIC_API_KEY=your_api_key\n');
    } else {
      console.log('%c🔑 Chart API key configured', 'color: #22C55E');
    }
    
    const validation = validateWalletConfig();
    
    if (!validation.valid) {
      console.warn('\n%c⚠️ Missing Wallet Configuration', 'font-size: 14px; font-weight: bold; color: #FFA500');
      console.warn('The following wallet addresses are not configured:');
      validation.missing.forEach(chain => {
        console.warn(`  - ${chain}`);
      });
      console.warn('\nPlease update your .env.local file with the required wallet addresses.');
      console.warn('See DEVNET_SETUP.md for instructions.\n');
    } else {
      console.log('%c✅ All wallet addresses configured', 'color: #22C55E');
    }
    
    // Check if using placeholder values
    const solWallet = process.env.NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET;
    const ethWallet = process.env.NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_DEVNET;
    const bscWallet = process.env.NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_DEVNET;
    
    const placeholders: string[] = [];
    if (solWallet?.includes('YOUR_') || solWallet?.includes('Your')) {
      placeholders.push('Solana');
    }
    if (ethWallet?.includes('YOUR_') || ethWallet?.includes('Your') || ethWallet === '0xYourSepoliaWalletAddressHere') {
      placeholders.push('Ethereum');
    }
    if (bscWallet?.includes('YOUR_') || bscWallet?.includes('Your') || bscWallet === '0xYourBSCTestnetWalletAddressHere') {
      placeholders.push('BSC');
    }
    
    if (placeholders.length > 0) {
      console.warn('\n%c⚠️ Placeholder Addresses Detected', 'font-size: 14px; font-weight: bold; color: #FFA500');
      console.warn('The following chains have placeholder addresses:');
      placeholders.forEach(chain => {
        console.warn(`  - ${chain}`);
      });
      console.warn('\nReplace these with your actual wallet addresses in .env.local\n');
    }
    
  }, []);

  return null; // This component doesn't render anything
}
