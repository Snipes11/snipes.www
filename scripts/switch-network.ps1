# Network Switch Helper Script
# Quick commands to switch between devnet and mainnet

Write-Host "`n🌐 Ticker Booster - Network Configuration Helper" -ForegroundColor Green
Write-Host "================================================`n" -ForegroundColor Green

# Check if .env.local exists
if (!(Test-Path ".env.local")) {
    Write-Host "❌ .env.local file not found!" -ForegroundColor Red
    Write-Host "Please run: cp .env.local.example .env.local`n" -ForegroundColor Yellow
    exit 1
}

# Read current network mode
$envContent = Get-Content ".env.local" -Raw
if ($envContent -match 'NEXT_PUBLIC_NETWORK_MODE=(\w+)') {
    $currentMode = $matches[1]
    if ($currentMode -eq "devnet") {
        Write-Host "📍 Current Mode: " -NoNewline
        Write-Host "DEVNET" -ForegroundColor Yellow
        Write-Host "   Networks: Solana Devnet, Ethereum Sepolia, BSC Testnet`n"
    } else {
        Write-Host "📍 Current Mode: " -NoNewline
        Write-Host "MAINNET" -ForegroundColor Green
        Write-Host "   Networks: Solana Mainnet, Ethereum Mainnet, BSC Mainnet`n"
    }
} else {
    Write-Host "⚠️  Network mode not found in .env.local`n" -ForegroundColor Yellow
}

# Show menu
Write-Host "What would you like to do?`n"
Write-Host "1. Switch to DEVNET (testing)" -ForegroundColor Yellow
Write-Host "2. Switch to MAINNET (production)" -ForegroundColor Green
Write-Host "3. Show current configuration"
Write-Host "4. Validate wallet setup"
Write-Host "5. Exit`n"

$choice = Read-Host "Enter your choice (1-5)"

switch ($choice) {
    "1" {
        Write-Host "`n🔄 Switching to DEVNET..." -ForegroundColor Yellow
        (Get-Content ".env.local" -Raw) -replace 'NEXT_PUBLIC_NETWORK_MODE=\w+', 'NEXT_PUBLIC_NETWORK_MODE=devnet' | Set-Content ".env.local"
        Write-Host "✅ Network mode set to DEVNET" -ForegroundColor Green
        Write-Host "🔸 Restart your development server for changes to take effect`n" -ForegroundColor Cyan
    }
    "2" {
        Write-Host "`n⚠️  Switching to MAINNET - This will use REAL money!" -ForegroundColor Red
        $confirm = Read-Host "Are you sure? Type 'YES' to confirm"
        if ($confirm -eq "YES") {
            (Get-Content ".env.local" -Raw) -replace 'NEXT_PUBLIC_NETWORK_MODE=\w+', 'NEXT_PUBLIC_NETWORK_MODE=mainnet' | Set-Content ".env.local"
            Write-Host "✅ Network mode set to MAINNET" -ForegroundColor Green
            Write-Host "🔸 Restart your development server for changes to take effect`n" -ForegroundColor Cyan
        } else {
            Write-Host "❌ Cancelled`n" -ForegroundColor Yellow
        }
    }
    "3" {
        Write-Host "`n📋 Current Configuration:`n" -ForegroundColor Cyan
        Get-Content ".env.local" | Select-String -Pattern "NEXT_PUBLIC_NETWORK_MODE|NEXT_PUBLIC_API_BASE_URL|NEXT_PUBLIC_WALLET"
        Write-Host ""
    }
    "4" {
        Write-Host "`n🔍 Validating wallet configuration...`n" -ForegroundColor Cyan
        $hasDevnetSol = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_DEVNET=.+")
        $hasDevnetEth = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_DEVNET=.+")
        $hasDevnetBsc = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_DEVNET=.+")
        $hasMainnetSol = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_MAINNET=.+")
        $hasMainnetEth = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_ETH_SECRET_KEY_MAINNET=.+")
        $hasMainnetBsc = $null -ne (Get-Content ".env.local" | Select-String "NEXT_PUBLIC_WALLET_BSC_SECRET_KEY_MAINNET=.+")
        
        Write-Host "Devnet Wallets:" -ForegroundColor Yellow
        Write-Host "  Solana: $(if($hasDevnetSol){'✅'}else{'❌'})"
        Write-Host "  Ethereum: $(if($hasDevnetEth){'✅'}else{'❌'})"
        Write-Host "  BSC: $(if($hasDevnetBsc){'✅'}else{'❌'})"
        
        Write-Host "`nMainnet Wallets:" -ForegroundColor Green
        Write-Host "  Solana: $(if($hasMainnetSol){'✅'}else{'❌'})"
        Write-Host "  Ethereum: $(if($hasMainnetEth){'✅'}else{'❌'})"
        Write-Host "  BSC: $(if($hasMainnetBsc){'✅'}else{'❌'})`n"
    }
    "5" {
        Write-Host "`n👋 Goodbye!`n" -ForegroundColor Cyan
        exit 0
    }
    default {
        Write-Host "`n❌ Invalid choice`n" -ForegroundColor Red
    }
}

Write-Host "For more information, see:" -ForegroundColor Cyan
Write-Host "  - QUICK_START.md"
Write-Host "  - DEVNET_SETUP.md`n"
