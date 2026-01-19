#!/bin/bash

# Network Switch Helper Script
# Quick commands to switch between devnet and mainnet

echo ""
echo "🌐 Ticker Booster - Network Configuration Helper"
echo "================================================"
echo ""

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local file not found!"
    echo "Please run: cp .env.local.example .env.local"
    echo ""
    exit 1
fi

# Read current network mode
current_mode=$(grep "NEXT_PUBLIC_NETWORK_MODE=" .env.local | cut -d'=' -f2)

if [ "$current_mode" = "devnet" ]; then
    echo "📍 Current Mode: DEVNET"
    echo "   Networks: Solana Devnet, Ethereum Sepolia, BSC Testnet"
elif [ "$current_mode" = "mainnet" ]; then
    echo "📍 Current Mode: MAINNET"
    echo "   Networks: Solana Mainnet, Ethereum Mainnet, BSC Mainnet"
else
    echo "⚠️  Network mode not found in .env.local"
fi
echo ""

# Show menu
echo "What would you like to do?"
echo ""
echo "1. Switch to DEVNET (testing)"
echo "2. Switch to MAINNET (production)"
echo "3. Show current configuration"
echo "4. Validate wallet setup"
echo "5. Exit"
echo ""

read -p "Enter your choice (1-5): " choice

case $choice in
    1)
        echo ""
        echo "🔄 Switching to DEVNET..."
        sed -i.bak 's/NEXT_PUBLIC_NETWORK_MODE=.*/NEXT_PUBLIC_NETWORK_MODE=devnet/' .env.local
        echo "✅ Network mode set to DEVNET"
        echo "🔸 Restart your development server for changes to take effect"
        echo ""
        ;;
    2)
        echo ""
        echo "⚠️  Switching to MAINNET - This will use REAL money!"
        read -p "Are you sure? Type 'YES' to confirm: " confirm
        if [ "$confirm" = "YES" ]; then
            sed -i.bak 's/NEXT_PUBLIC_NETWORK_MODE=.*/NEXT_PUBLIC_NETWORK_MODE=mainnet/' .env.local
            echo "✅ Network mode set to MAINNET"
            echo "🔸 Restart your development server for changes to take effect"
        else
            echo "❌ Cancelled"
        fi
        echo ""
        ;;
    3)
        echo ""
        echo "📋 Current Configuration:"
        echo ""
        grep -E "NEXT_PUBLIC_NETWORK_MODE|NEXT_PUBLIC_API_BASE_URL|NEXT_PUBLIC_WALLET" .env.local
        echo ""
        ;;
    4)
        echo ""
        echo "🔍 Validating wallet configuration..."
        echo ""
        
        echo "Devnet Wallets:"
        if grep -q "NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET=..*" .env.local; then
            echo "  Solana: ✅"
        else
            echo "  Solana: ❌"
        fi
        
        if grep -q "NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_DEVNET=..*" .env.local; then
            echo "  Ethereum: ✅"
        else
            echo "  Ethereum: ❌"
        fi
        
        if grep -q "NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_DEVNET=..*" .env.local; then
            echo "  BSC: ✅"
        else
            echo "  BSC: ❌"
        fi
        
        echo ""
        echo "Mainnet Wallets:"
        if grep -q "NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_MAINNET=..*" .env.local; then
            echo "  Solana: ✅"
        else
            echo "  Solana: ❌"
        fi
        
        if grep -q "NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_MAINNET=..*" .env.local; then
            echo "  Ethereum: ✅"
        else
            echo "  Ethereum: ❌"
        fi
        
        if grep -q "NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_MAINNET=..*" .env.local; then
            echo "  BSC: ✅"
        else
            echo "  BSC: ❌"
        fi
        echo ""
        ;;
    5)
        echo ""
        echo "👋 Goodbye!"
        echo ""
        exit 0
        ;;
    *)
        echo ""
        echo "❌ Invalid choice"
        echo ""
        ;;
esac

echo "For more information, see:"
echo "  - QUICK_START.md"
echo "  - DEVNET_SETUP.md"
echo ""
