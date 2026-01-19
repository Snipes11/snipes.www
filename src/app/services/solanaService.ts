import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { IS_DEVNET, SOLANA_WALLET_ADDRESS } from "../utils/networkConfig";

// Solana RPC endpoints
const SOLANA_RPC_URL = IS_DEVNET
  ? "https://api.devnet.solana.com"
  : process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

export interface TransactionValidationResult {
  verified: boolean;
  amountReceived: number;
  senderAddress: string;
  recipientAddress: string;
  error?: string;
}

export interface ValidateTransactionParams {
  txhash: string;
  expectedAmount: number;
  senderWalletAddress: string;
}

/**
 * SolanaService - Handles blockchain validation for Solana transactions
 * 
 * This service verifies:
 * 1. Transaction exists and is confirmed
 * 2. Sender wallet matches the provided address
 * 3. Recipient is the admin/platform wallet
 * 4. Amount received matches expected payment
 */
export class SolanaService {
  private connection: Connection;
  private adminWalletAddress: string;

  constructor() {
    this.connection = new Connection(SOLANA_RPC_URL, "confirmed");
    this.adminWalletAddress = SOLANA_WALLET_ADDRESS || "";
    
    if (!this.adminWalletAddress) {
      console.warn("⚠️ Admin wallet address not configured");
    }
  }

  /**
   * Validates a Solana transaction for boost payment
   * 
   * Performs:
   * - Fetches transaction from Solana network
   * - Validates sender wallet matches
   * - Validates recipient is admin wallet
   * - Validates amount matches expected payment
   */
  async validateTransaction(
    params: ValidateTransactionParams
  ): Promise<TransactionValidationResult> {
    const { txhash, expectedAmount, senderWalletAddress } = params;

    try {
      // 1. Fetch transaction from Solana network
      const transaction = await this.connection.getTransaction(txhash, {
        maxSupportedTransactionVersion: 0,
      });

      if (!transaction) {
        return {
          verified: false,
          amountReceived: 0,
          senderAddress: "",
          recipientAddress: "",
          error: "Transaction not found on Solana network",
        };
      }

      // 2. Check if transaction failed
      if (transaction.meta?.err) {
        return {
          verified: false,
          amountReceived: 0,
          senderAddress: "",
          recipientAddress: "",
          error: "Transaction failed on-chain",
        };
      }

      // 3. Extract transaction details
      const message = transaction.transaction.message;
      const accountKeys = this.getAccountKeys(message);
      const preBalances = transaction.meta?.preBalances || [];
      const postBalances = transaction.meta?.postBalances || [];

      if (accountKeys.length < 2 || preBalances.length < 2 || postBalances.length < 2) {
        return {
          verified: false,
          amountReceived: 0,
          senderAddress: "",
          recipientAddress: "",
          error: "Invalid transaction structure",
        };
      }

      // 4. Get sender (first account is typically the fee payer/sender)
      const senderPubkey = accountKeys[0].toString();
      
      // 5. Find the admin wallet in the transaction
      const adminWalletPubkey = new PublicKey(this.adminWalletAddress);
      const adminIndex = accountKeys.findIndex(
        (key) => key.toString() === adminWalletPubkey.toString()
      );

      if (adminIndex === -1) {
        return {
          verified: false,
          amountReceived: 0,
          senderAddress: senderPubkey,
          recipientAddress: "",
          error: `Admin wallet not found in transaction. Expected: ${this.adminWalletAddress}`,
        };
      }

      // 6. Validate sender matches
      if (senderPubkey.toLowerCase() !== senderWalletAddress.toLowerCase()) {
        return {
          verified: false,
          amountReceived: 0,
          senderAddress: senderPubkey,
          recipientAddress: adminWalletPubkey.toString(),
          error: `Sender mismatch. Transaction from: ${senderPubkey}, Expected: ${senderWalletAddress}`,
        };
      }

      // 7. Calculate amount received by admin wallet
      const amountReceived = 
        (postBalances[adminIndex] - preBalances[adminIndex]) / LAMPORTS_PER_SOL;

      // 8. Validate amount (with small tolerance for rounding)
      const tolerance = 0.001; // 0.001 SOL tolerance
      if (amountReceived < expectedAmount - tolerance) {
        return {
          verified: false,
          amountReceived,
          senderAddress: senderPubkey,
          recipientAddress: adminWalletPubkey.toString(),
          error: `Insufficient payment. Expected: ${expectedAmount} SOL, Received: ${amountReceived} SOL`,
        };
      }

      // 9. All validations passed
      return {
        verified: true,
        amountReceived,
        senderAddress: senderPubkey,
        recipientAddress: adminWalletPubkey.toString(),
      };
    } catch (error: any) {
      console.error("Solana transaction validation error:", error);
      return {
        verified: false,
        amountReceived: 0,
        senderAddress: "",
        recipientAddress: "",
        error: error.message || "Failed to validate transaction",
      };
    }
  }

  /**
   * Extracts account keys from transaction message
   * Handles both legacy and versioned transactions
   */
  private getAccountKeys(message: any): PublicKey[] {
    // Handle versioned transactions (v0)
    if (message.staticAccountKeys) {
      return message.staticAccountKeys;
    }
    // Handle legacy transactions
    if (message.accountKeys) {
      return message.accountKeys;
    }
    // Handle compiled message format
    if (message.compiledInstructions) {
      return message.staticAccountKeys || [];
    }
    return [];
  }

  /**
   * Get admin wallet address for display purposes
   */
  getAdminWalletAddress(): string {
    return this.adminWalletAddress;
  }

  /**
   * Check if the service is properly configured
   */
  isConfigured(): boolean {
    return !!this.adminWalletAddress;
  }
}

// Export singleton instance
export const solanaService = new SolanaService();
