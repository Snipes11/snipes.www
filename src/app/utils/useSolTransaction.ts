import { useState, useCallback, useRef } from "react";
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { IS_DEVNET, getWalletAddress } from "./networkConfig";

// Reliable RPC endpoints with fallbacks
const DEVNET_RPC_ENDPOINTS = [
  "https://api.devnet.solana.com",
  "https://devnet.helius-rpc.com/?api-key=1d8740dc-e5f4-421c-b823-e1bad1889eff",
];

const MAINNET_RPC_ENDPOINTS = [
  "https://api.mainnet-beta.solana.com",
  "https://solana-mainnet.g.alchemy.com/v2/demo",
];

// Track processed transactions to prevent resubmission
const processedTransactions = new Set<string>();

// Cooldown tracking to prevent rapid resubmissions
let lastTransactionTime = 0;
const TRANSACTION_COOLDOWN_MS = 10000; // 10 second cooldown between transactions

interface UseSolanaTransactionResult {
  handleTransaction: (amount: number, useDevnet?: boolean) => Promise<string | null>;
  loading: boolean;
  error: string | null;
  success: boolean;
  lastSignature: string | null;
}

/**
 * Creates a reliable Solana connection with fallback endpoints
 */
async function getReliableConnection(useDevnet: boolean): Promise<Connection> {
  const endpoints = useDevnet ? DEVNET_RPC_ENDPOINTS : MAINNET_RPC_ENDPOINTS;
  
  for (const endpoint of endpoints) {
    try {
      console.log(`Trying RPC endpoint: ${endpoint}`);
      const conn = new Connection(endpoint, "confirmed");
      // Test the connection
      await conn.getLatestBlockhash("confirmed");
      console.log(`✅ Connected to: ${endpoint}`);
      return conn;
    } catch (error: any) {
      console.warn(`❌ RPC endpoint failed: ${endpoint}`, error.message);
    }
  }
  
  throw new Error("All Solana RPC endpoints failed. Please try again later.");
}

export function useSolTransaction(
  walletProvider: any,
  providedConnection: any
): UseSolanaTransactionResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [lastSignature, setLastSignature] = useState<string | null>(null);
  const isProcessingRef = useRef(false);

  const handleTransaction = useCallback(
    async (amount: number, useDevnet: boolean = IS_DEVNET): Promise<string | null> => {
      // === RESUBMISSION PREVENTION ===
      
      // Check 1: Prevent concurrent transactions
      if (isProcessingRef.current) {
        console.warn("⚠️ Transaction already in progress. Please wait.");
        throw new Error("A transaction is already in progress. Please wait for it to complete.");
      }
      
      // Check 2: Cooldown between transactions
      const now = Date.now();
      const timeSinceLastTx = now - lastTransactionTime;
      if (timeSinceLastTx < TRANSACTION_COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((TRANSACTION_COOLDOWN_MS - timeSinceLastTx) / 1000);
        console.warn(`⚠️ Please wait ${remainingSeconds}s before submitting another transaction.`);
        throw new Error(`Please wait ${remainingSeconds} seconds before submitting another transaction. This prevents duplicate charges.`);
      }
      
      // Mark as processing
      isProcessingRef.current = true;
      lastTransactionTime = now;
      
      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        if (!walletProvider || !walletProvider.publicKey) {
          throw new Error("Wallet not connected.");
        }

        // Get a reliable connection (with fallback endpoints)
        console.log("=== Getting Reliable Connection ===");
        let connection: Connection;
        try {
          // First try to use provided connection
          if (providedConnection) {
            try {
              await providedConnection.getLatestBlockhash("confirmed");
              connection = providedConnection;
              console.log("Using provided connection:", (providedConnection as any)?._rpcEndpoint);
            } catch {
              console.warn("Provided connection failed, getting reliable connection...");
              connection = await getReliableConnection(useDevnet);
            }
          } else {
            connection = await getReliableConnection(useDevnet);
          }
        } catch (connError: any) {
          throw new Error(`Failed to connect to Solana network: ${connError.message}`);
        }

        // Log connection details
        console.log("=== Transaction Setup ===");
        console.log("Connection RPC endpoint:", (connection as any)._rpcEndpoint);
        console.log("Using network:", useDevnet ? "devnet" : "mainnet");
        console.log("Network mode from config:", IS_DEVNET ? "devnet" : "mainnet");
        console.log("Wallet provider:", walletProvider.constructor?.name);
        console.log("Wallet public key:", walletProvider.publicKey.toBase58());

        const sender = walletProvider.publicKey;
        
        // Check wallet balance before proceeding
        try {
          const balance = await connection.getBalance(sender);
          const balanceInSol = balance / LAMPORTS_PER_SOL;
          const requiredLamports = amount * LAMPORTS_PER_SOL;
          const estimatedFee = 5000; // Estimate 5000 lamports for transaction fee
          const rentExemptMinimum = 890880; // Minimum ~0.00089 SOL to keep account rent-exempt
          
          console.log(`Wallet balance: ${balanceInSol} SOL (${balance} lamports)`);
          console.log(`Required amount: ${amount} SOL + fees + rent minimum`);
          console.log(`Total required: ${(requiredLamports + estimatedFee + rentExemptMinimum) / LAMPORTS_PER_SOL} SOL`);
          
          if (balance < requiredLamports + estimatedFee + rentExemptMinimum) {
            const totalRequired = (requiredLamports + estimatedFee + rentExemptMinimum) / LAMPORTS_PER_SOL;
            throw new Error(`Insufficient funds. You have ${balanceInSol.toFixed(4)} SOL but need ${totalRequired.toFixed(4)} SOL (${amount} SOL + gas fees + rent minimum).`);
          }
        } catch (balanceError: any) {
          if (balanceError?.message?.includes("Insufficient funds")) {
            throw balanceError;
          }
          console.warn("Could not check balance:", balanceError);
          // Continue anyway if balance check fails
        }
        
        // Use wallet address from network configuration
        const recipientAddress = getWalletAddress('solana');
          
        console.log("Network:", IS_DEVNET ? "devnet" : "mainnet");
        console.log("Recipient address from config:", recipientAddress);
          
        if (!recipientAddress) {
          throw new Error(`Recipient wallet address not configured for ${IS_DEVNET ? 'devnet' : 'mainnet'}. Please set NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_${IS_DEVNET ? 'DEVNET' : 'MAINNET'} in .env.local`);
        }
        
        // Check for invalid/placeholder addresses
        if (recipientAddress === '11111111111111111111111111111111') {
          throw new Error(`Invalid recipient address. Please update NEXT_PUBLIC_WALLET_SOL_SECRET_KEY_${IS_DEVNET ? 'DEVNET' : 'MAINNET'} in .env.local with your actual Solana wallet address.`);
        }
        
        let recipient: PublicKey;
        try {
          recipient = new PublicKey(recipientAddress);
          
          // Validate it's not a system program or other invalid address
          if (recipient.equals(new PublicKey('11111111111111111111111111111111'))) {
            throw new Error('Cannot send to system program address');
          }
          
          console.log("Recipient PublicKey valid:", recipient.toBase58());
        } catch (pubkeyError: any) {
          throw new Error(`Invalid recipient address format: ${recipientAddress}. Please check your .env.local file.`);
        }

        const lamportsToSend = amount * LAMPORTS_PER_SOL;
        console.log("Transaction details:", {
          from: sender.toBase58(),
          to: recipient.toBase58(),
          amount: amount,
          lamports: lamportsToSend,
          network: useDevnet ? "devnet" : "mainnet"
        });

        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: sender,
            toPubkey: recipient,
            lamports: lamportsToSend,
          })
        );

        transaction.feePayer = sender;
        
        let blockhashInfo;
        try {
          blockhashInfo = await connection.getLatestBlockhash("confirmed");
          transaction.recentBlockhash = blockhashInfo.blockhash;
          transaction.lastValidBlockHeight = blockhashInfo.lastValidBlockHeight;
          console.log("Blockhash obtained:", {
            blockhash: blockhashInfo.blockhash,
            lastValidBlockHeight: blockhashInfo.lastValidBlockHeight
          });
        } catch (blockhashError: any) {
          console.error("Failed to get blockhash:", blockhashError);
          throw new Error(`Failed to connect to ${useDevnet ? 'devnet' : 'mainnet'}: ${blockhashError.message}`);
        }

        // Validate transaction before signing
        try {
          transaction.compileMessage();
          console.log("Transaction compiled successfully");
        } catch (compileError: any) {
          console.error("Transaction compilation failed:", compileError);
          throw new Error(`Invalid transaction: ${compileError.message}`);
        }

        let signature: string;
        try {
          console.log("=== Preparing Transaction Signing ===");
          console.log("Transaction serialized length:", transaction.serialize({ requireAllSignatures: false }).length);
          console.log("Wallet provider type:", walletProvider.constructor?.name);
          console.log("Has signTransaction?", typeof walletProvider.signTransaction);
          console.log("Expected network:", useDevnet ? "devnet" : "mainnet");
          console.log("Connection endpoint:", (connection as any)?._rpcEndpoint);
          
          // Validate wallet supports signing
          if (!walletProvider.signTransaction) {
            throw new Error("Wallet does not support signing transactions. Please reconnect your wallet.");
          }
          
          // Add network validation message
          console.warn("⚠️ IMPORTANT: Make sure your Phantom wallet is set to DEVNET!");
          console.warn("   Phantom → Settings → Developer Settings → Enable Testnet Mode → Select Devnet");
          
          console.log("Requesting wallet to sign transaction...");
          let signedTx;
          try {
            signedTx = await walletProvider.signTransaction(transaction);
            console.log("✅ Transaction signed successfully by wallet");
          } catch (signError: any) {
            console.error("❌ Sign error details:", signError);
            console.error("Sign error message:", signError?.message);
            console.error("Sign error code:", signError?.code);
            console.error("Sign error name:", signError?.name);
            console.error("Sign error string:", String(signError));
            
            const errorString = String(signError?.message || signError || '').toLowerCase();
            
            // Handle Phantom "Unexpected error" - usually means network mismatch
            if (errorString.includes("unexpected") || errorString.includes("error")) {
              const networkName = IS_DEVNET ? "DEVNET" : "MAINNET";
              throw new Error(
                `Wallet network mismatch! Your Phantom wallet must be on ${networkName}. ` +
                `Go to Phantom → Settings → Developer Settings → ${IS_DEVNET ? 'Enable Testnet Mode → Select Devnet' : 'Disable Testnet Mode'}. ` +
                `Then refresh this page and reconnect.`
              );
            }
            
            // User rejection
            if (errorString.includes("user rejected") || errorString.includes("rejected") || signError?.code === 4001) {
              throw new Error("Transaction cancelled by user");
            }
            
            // Re-throw with more context
            throw new Error(`Wallet signing failed: ${signError?.message || 'Unknown error'}. Make sure your wallet is on ${IS_DEVNET ? 'Devnet' : 'Mainnet'}.`);
          }
          
          console.log("Sending signed transaction to network...");
          signature = await connection.sendRawTransaction(signedTx.serialize(), {
            skipPreflight: true,  // Skip preflight to avoid "already processed" errors
            preflightCommitment: 'confirmed',
            maxRetries: 3
          });
          console.log("Transaction sent with signature:", signature);
        } catch (walletError: any) {
          console.error("Wallet/Transaction error (full object):", walletError);
          console.error("Wallet error message:", walletError?.message);
          console.error("Wallet error code:", walletError?.code);
          console.error("Wallet error stack:", walletError?.stack);
          
          // Handle "already processed" error - transaction was actually successful!
          const errorMsg = walletError?.message || walletError?.toString() || '';
          if (errorMsg.includes("already been processed") || errorMsg.includes("AlreadyProcessed")) {
            // Try to extract the signature from the transaction
            console.log("Transaction was already processed - it likely succeeded!");
            // The transaction succeeded but we're getting a duplicate error
            // This can happen if the network confirmed it before we got the response
            throw new Error("Transaction already processed. Your previous transaction may have succeeded. Please check your wallet history before trying again.");
          }
          
          // Handle wallet-specific errors
          if (walletError?.message?.includes("User rejected") || 
              walletError?.message?.includes("rejected") ||
              walletError?.code === 4001 || 
              walletError?.code === "ACTION_REJECTED") {
            throw new Error("User rejected the transaction");
          }
          
          if (walletError?.message?.includes("Insufficient funds") || 
              walletError?.message?.includes("insufficient")) {
            throw new Error("Insufficient funds for transaction");
          }
          
          // Handle blockhash expired
          if (errorMsg.includes("Blockhash not found") || errorMsg.includes("blockhash")) {
            throw new Error("Transaction expired. Please try again with a fresh transaction.");
          }
          
          // Check for network mismatch
          if (walletError?.message?.includes("cluster") || 
              walletError?.message?.includes("network") ||
              walletError?.message?.includes("Unexpected")) {
            throw new Error(`Network error: Please switch your Phantom wallet to ${useDevnet ? 'Devnet' : 'Mainnet-Beta'}. Go to Phantom Settings → Network → ${useDevnet ? 'Devnet' : 'Mainnet-Beta'}`);
          }
          
          // Pass through the actual error message
          throw new Error(`Transaction failed: ${errorMsg}. Ensure your wallet is on ${useDevnet ? 'Devnet' : 'Mainnet-Beta'}.`);
        }

        console.log("Transaction sent. Waiting for confirmation...", signature);

        const isConfirmed = await checkTransactionStatus(connection, signature);

        if (isConfirmed) {
          setSuccess(true);
          setLastSignature(signature);
          // Track this transaction as processed
          processedTransactions.add(signature);
          console.log("✅ Transaction confirmed:", signature);
          console.log("💡 Save this signature if you need to retry the backend call:", signature);
          return signature;
        } else {
          // Transaction might still have succeeded, save signature just in case
          setLastSignature(signature);
          console.warn("⚠️ Transaction may have succeeded but confirmation timed out. Signature:", signature);
          throw new Error(`Transaction confirmation timed out. Your transaction may have succeeded. Signature: ${signature}. Check your wallet before retrying.`);
        }
      } catch (err: any) {
        // Log the full error for debugging
        console.error("Transaction error (full):", err);
        console.error("Error message:", err?.message);
        console.error("Error code:", err?.code);
        console.error("Error name:", err?.name);
        
        let errorMessage = "An unexpected error occurred.";
        
        // Check for specific error types
        if (err?.message) {
          errorMessage = err.message;
        } else if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
          errorMessage = "User rejected the transaction";
        } else if (err?.code === -32603) {
          errorMessage = "RPC error: Transaction failed";
        } else if (typeof err === 'string') {
          errorMessage = err;
        }
        
        setError(errorMessage);
        throw new Error(errorMessage); // Re-throw so the calling code can handle it
      } finally {
        setLoading(false);
        // Reset processing flag after a short delay to prevent immediate resubmission
        setTimeout(() => {
          isProcessingRef.current = false;
        }, 2000);
      }
    },
    [walletProvider, providedConnection]
  );

  return { handleTransaction, loading, error, success, lastSignature };
}

// Vérifie si la transaction est confirmée
async function checkTransactionStatus(
  connection: any,
  signature: string
): Promise<boolean> {
  let retries = 5;
  while (retries > 0) {
    const status = await connection.getSignatureStatus(signature);

    if (status?.value?.confirmationStatus === "confirmed") {
      return true;
    }

    retries--;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}
