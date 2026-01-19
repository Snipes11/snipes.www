# 🚀 Quick Start - Devnet Testing

Your application is now configured for devnet testing! Follow these steps to get started.

## ✅ What's Been Configured

1. **Network Configuration System** - Easy switching between devnet/mainnet
2. **Environment Variables** - Structured `.env.local` file with all necessary settings
3. **Network Badge** - Visual indicator showing which network mode is active
4. **Multi-chain Support** - Solana Devnet, Ethereum Sepolia, BSC Testnet

## 🎯 Current Status

Your `.env.local` is set to:
- ✅ Network Mode: **DEVNET**
- ✅ Solana Devnet wallet configured
- ⚠️ Ethereum Sepolia wallet needs configuration
- ⚠️ BSC Testnet wallet needs configuration

## 📝 Next Steps

### 1. Add Your Ethereum Sepolia Wallet

Edit `.env.local`:
```env
NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_DEVNET=0xYourSepoliaWalletAddress
```

Get testnet ETH: https://sepoliafaucet.com/

### 2. Add Your BSC Testnet Wallet

Edit `.env.local`:
```env
NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_DEVNET=0xYourBSCTestnetWalletAddress
```

Get testnet BNB: https://testnet.bnbchain.org/faucet-smart

### 3. Start Development Server

```bash
npm run dev
```

### 4. Verify Configuration

Open http://localhost:3000 and check:
- 🟠 Orange "DEVNET MODE" badge appears in bottom-right
- Browser console shows network configuration
- Wallet connects to testnet networks

## 🧪 Testing Features

### Test Solana Transactions
1. Connect your Phantom/Solflare wallet
2. Switch wallet to Devnet
3. Ensure you have devnet SOL
4. Try making a test payment

### Test Ethereum Transactions
1. Connect your MetaMask wallet
2. Switch to Sepolia network
3. Ensure you have testnet ETH
4. Try making a test payment

### Test BSC Transactions
1. Connect your MetaMask wallet
2. Switch to BSC Testnet
3. Ensure you have testnet BNB
4. Try making a test payment

## 🔄 Switching to Mainnet (When Ready)

1. Edit `.env.local`:
```env
NEXT_PUBLIC_NETWORK_MODE=mainnet
```

2. Add mainnet wallet addresses
3. Update API URL if needed
4. Restart server

The badge will turn green and show "MAINNET MODE"

## 📚 Documentation

- Full setup guide: [DEVNET_SETUP.md](DEVNET_SETUP.md)
- Example env: [.env.local.example](.env.local.example)

## 🆘 Troubleshooting

### Wallet won't connect
- Make sure wallet is on the correct network (devnet/testnet)
- Check browser console for errors
- Refresh the page

### Transactions failing
- Verify you have enough test tokens
- Check wallet addresses in `.env.local` are correct
- Ensure network mode matches your wallet network

### Can't see network badge
- Check that `NEXT_PUBLIC_NETWORK_MODE` is set in `.env.local`
- Restart the development server
- Clear browser cache

## 🎉 You're Ready!

Your application is now configured for safe testing on devnet. All transactions will use test tokens and test networks.

**Happy testing! 🧪**
