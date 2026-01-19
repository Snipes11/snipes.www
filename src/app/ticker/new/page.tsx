"use client";
import {
  Card,
  Input,
  Select,
  Option,
  Button,
  Textarea,
  Typography,
  Checkbox,
  Alert,
} from "@material-tailwind/react";
import Header from "@/app/components/Header";
import HotTickers from "@/app/components/HotTickersBanner";
import React, { useState, useMemo } from "react";
import { object, string, boolean } from "yup";
import { useFormik } from "formik";
import Footer from "@/app/components/Footer";
import FormCreateTiker from "@/app/interface/FormCreateTiker.interface";
import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import {
  useAppKitConnection,
  type Provider,
} from "@reown/appkit-adapter-solana/react";
import { useSolTransaction } from "@/app/utils/useSolTransaction";
import { Connection, clusterApiUrl } from "@solana/web3.js";
import axios from "axios";
import Cookies from "js-cookie";

export default function CreateTickerPage() {
  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error";
    open: boolean;
  }>({
    message: "",
    type: "success",
    open: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [useDevnet, setUseDevnet] = useState(true); // Toggle for testnet
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider<Provider>("solana");
  const { connection: defaultConnection } = useAppKitConnection();
  
  // Create connection based on network selection
  const connection = useMemo(() => {
    if (useDevnet) {
      return new Connection(clusterApiUrl("devnet"), "confirmed");
    }
    // Use default connection for mainnet (from AppKit)
    return defaultConnection;
  }, [useDevnet, defaultConnection]);
  
  const { handleTransaction } = useSolTransaction(walletProvider, connection);
  
  // Prevent hydration errors
  React.useEffect(() => {
    setIsMounted(true);
  }, []);
  const formSchema = object({
    ticker: string().required("Ticker is required"),
    name: string().required("Name is required"),
    category: string().required("Category is required"),
    presale: boolean(),
    network: string().required("Network is required"),
    contract: string().required("Contract is required"),
    chartKey: string(),
    dexScreenerUrl: string(),
    launchDate: string().required("Launch Date is required"),
    logoUrl: string(),
    youtubeId: string(),
    buyUrl: string().url("Must be a valid URL"),
    dexToolsUrl: string().url("Must be a valid URL"),
    pumpFunUrl: string().url("Must be a valid URL"),
    blockchainUrl: string(),
    cmcUrl: string(),
    cgUrl: string(),
    websiteUrl: string(),
    whitepaperUrl: string(),
    telegramUrl: string(),
    twitterUrl: string(),
    discordUrl: string(),
    youtubeUrl: string(),
  });

  const formik = useFormik<FormCreateTiker>({
    initialValues: {
      ticker: "",
      name: "",
      category: "",
      presale: false,
      network: "",
      contract: "",
      chartKey: "",
      dexScreenerUrl: "",
      launchDate: "",
      description: "",
      logoUrl: "",
      youtubeId: "",
      buyUrl: "",
      dexToolsUrl: "",
      pumpFunUrl: "",
      blockchainUrl: "",
      cmcUrl: "",
      cgUrl: "",
      websiteUrl: "",
      whitepaperUrl: "",
      telegramUrl: "",
      twitterUrl: "",
      discordUrl: "",
      youtubeUrl: "",
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      await handleSubmitWithPayment(values);
    },
  });

  const handleSubmitWithPayment = async (values: FormCreateTiker) => {
    if (!address || !isConnected) {
      setAlert({
        message: "Please connect your Solana wallet first",
        type: "error",
        open: true,
      });
      return;
    }

    setIsSubmitting(true);
    let transactionSignature: string | null = null;
    let listingData: any = null;

    try {
      // Verify connection is working
      setAlert({
        message: `Connecting to ${useDevnet ? 'Devnet' : 'Mainnet'}...`,
        type: "success",
        open: true,
      });

      // Test connection
      try {
        const version = await connection.getVersion();
        console.log("Connected to Solana cluster:", version);
        console.log("Using network:", useDevnet ? "devnet" : "mainnet");
      } catch (connError: any) {
        throw new Error(`Failed to connect to ${useDevnet ? 'devnet' : 'mainnet'}: ${connError.message}`);
      }

      // Verify wallet address
      console.log("Wallet address:", address);
      console.log("Wallet connected:", isConnected);

      // Step 1: Process payment (1 SOL)
      setAlert({
        message: `Processing payment of 1 SOL${useDevnet ? ' (Devnet)' : ''}... Please approve in your wallet`,
        type: "success",
        open: true,
      });

      transactionSignature = await handleTransaction(1, useDevnet); // 1 SOL, pass network

      if (!transactionSignature) {
        throw new Error("Transaction was not completed. Please try again.");
      }

      console.log("Payment successful:", transactionSignature);

      // Step 2: Submit ticker data to backend
      setAlert({
        message: "Payment confirmed! Creating your token listing...",
        type: "success",
        open: true,
      });

      // Prepare data for backend
      listingData = {
        ...values,
        walletAddress: address,
        transactionSignature,
        listingFee: 1,
        currency: "SOL",
        network: "solana",
        networkType: useDevnet ? "devnet" : "mainnet",
      };
      
      console.log("Submitting listing data to backend:", listingData);

      // Step 1: Get auth token from cookies or fetch new one
      let authToken = Cookies.get("authToken");
      
      // Clear old token if it starts with "Bearer " (old format)
      if (authToken && authToken.startsWith('Bearer ')) {
        console.log("🔧 Clearing old auth token format");
        Cookies.remove("authToken");
        authToken = null;
      }
      
      if (!authToken && address) {
        console.log("📝 No auth token found, fetching new one for wallet:", address);
        setAlert({
          message: "Authenticating wallet...",
          type: "success",
          open: true,
        });
        
        try {
          // Try the correct endpoint path
          console.log("🔐 Calling /api/auth-token with wallet:", address);
          const tokenResponse = await axios.post("/api/auth-token", {
            wallet_address: address,
          });
          
          console.log("✅ Auth token response:", tokenResponse.data);
          
          if (!tokenResponse.data.token) {
            console.error("❌ No token in response:", tokenResponse.data);
            throw new Error("No token returned from auth endpoint");
          }
          
          authToken = tokenResponse.data.token;
          
          // Store token in cookie
          Cookies.set("authToken", authToken, {
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            expires: 7, // 7 days
          });
          
          console.log("✅ Auth token stored successfully");
        } catch (tokenError: any) {
          console.error("❌ Failed to get auth token:", {
            status: tokenError?.response?.status,
            statusText: tokenError?.response?.statusText,
            data: tokenError?.response?.data,
            message: tokenError?.message,
            endpoint: "/api/auth-token"
          });
          
          setAlert({
            message: `Authentication failed: ${tokenError?.response?.data?.error || tokenError.message}`,
            type: "error",
            open: true,
          });
          setIsSubmitting(false);
          return;
        }
      } else if (authToken) {
        console.log("✅ Using existing auth token from cookies");
      }

      // Step 2: Verify we have a token
      if (!authToken) {
        console.error("❌ No auth token available");
        setAlert({
          message: "Authentication required. Please try again.",
          type: "error",
          open: true,
        });
        setIsSubmitting(false);
        return;
      }

      // Step 3: Call Next.js API route which proxies to backend
      console.log("📤 Sending token creation request with auth token");
      setAlert({
        message: "Creating token listing...",
        type: "success",
        open: true,
      });
      
      try {
        const response = await axios.post(
          "/api/token/create",
          listingData,
          {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${authToken}`,
            },
            timeout: 30000,
          }
        );

        console.log("Backend response:", response.data);

        if (response.data) {
          setAlert({
            message: "Token listed successfully! Redirecting...",
            type: "success",
            open: true,
          });

          // Reset form
          formik.resetForm();

          // Redirect to token page after 2 seconds
          setTimeout(() => {
            window.location.href = "/";
          }, 2000);
        }
      } catch (backendError: any) {
        console.error("Backend API error:", backendError);
        
        // Payment was successful but backend listing failed
        setAlert({
          message: `✅ Payment successful! Transaction: ${transactionSignature.slice(0, 8)}...${transactionSignature.slice(-8)}
          
⚠️ However, the backend listing API is not available yet. Your payment has been recorded on the blockchain.

Please contact support with your transaction signature to complete the listing.`,
          type: "success",
          open: true,
        });
        
        // Log the full listing data for the user to save
        console.log("=== SAVE THIS DATA FOR YOUR LISTING ===");
        console.log("Transaction Signature:", transactionSignature);
        console.log("Listing Data:", listingData);
        console.log("View transaction:", useDevnet 
          ? `https://explorer.solana.com/tx/${transactionSignature}?cluster=devnet`
          : `https://explorer.solana.com/tx/${transactionSignature}`);
        console.log("======================================");
        
        // Don't throw - payment was successful
        setIsSubmitting(false);
        return;
      }
    } catch (error: any) {
      console.error("Error creating ticker:", error);
      console.error("Error response:", error?.response?.data);
      console.error("Error status:", error?.response?.status);
      
      // Check if payment was successful (transactionSignature exists)
      // This means the error is just with the backend API, not the payment
      const paymentSuccessful = error?.message?.includes("Network Error") && 
                                typeof transactionSignature !== 'undefined';
      
      if (paymentSuccessful) {
        // Payment went through, just backend API call failed (CORS issue)
        setAlert({
          message: `✅ Payment successful! 
          
Transaction: ${transactionSignature}

⚠️ Note: The listing data couldn't be sent to the backend due to a CORS issue. Your payment has been recorded on the blockchain.

View your transaction: ${useDevnet 
  ? `https://explorer.solana.com/tx/${transactionSignature}?cluster=devnet`
  : `https://explorer.solana.com/tx/${transactionSignature}`}

The backend will process your listing once the CORS configuration is updated.`,
          type: "success",
          open: true,
        });
        
        console.log("=== PAYMENT SUCCESSFUL ===");
        console.log("Transaction Signature:", transactionSignature);
        console.log("View transaction:", useDevnet 
          ? `https://explorer.solana.com/tx/${transactionSignature}?cluster=devnet`
          : `https://explorer.solana.com/tx/${transactionSignature}`);
        console.log("Listing Data:", listingData);
        console.log("========================");
        
        setIsSubmitting(false);
        return;
      }
      
      let errorMessage = "Failed to create token listing";
      
      // Handle backend API errors
      if (error?.response?.data?.error) {
        errorMessage = `Backend error: ${error.response.data.error}`;
        console.error("Backend error details:", error.response.data);
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.status === 404) {
        errorMessage = "Backend endpoint not found. The /tokens/create endpoint may not be implemented yet.";
      } else if (error?.response?.status === 500) {
        errorMessage = "Backend server error. Please try again or contact support.";
      } else if (error?.response?.status === 400) {
        errorMessage = "Invalid data sent to backend. Please check all required fields.";
      } else if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        errorMessage = "Request timeout. The backend took too long to respond.";
      } else if (error?.message?.includes("Network Error")) {
        errorMessage = "Cannot connect to backend API. Please check your internet connection.";
      }
      // Handle transaction errors
      else if (error?.message?.includes("User rejected") || error?.message?.includes("rejected the request")) {
        errorMessage = "Transaction was rejected. Please approve the transaction in your wallet.";
      } else if (error?.message?.includes("Insufficient funds") || error?.message?.includes("insufficient")) {
        errorMessage = `Insufficient ${useDevnet ? 'devnet ' : ''}SOL balance. You need at least 1 SOL plus gas fees.${useDevnet ? ' Get free devnet SOL from the faucet.' : ''}`;
      } else if (error?.message?.includes("not completed") || error?.message?.includes("not confirmed")) {
        errorMessage = "Transaction was cancelled or failed to confirm. Please try again.";
      } else if (error?.message?.includes("Wallet not connected") || error?.message?.includes("not connected")) {
        errorMessage = "Please connect your Solana wallet first.";
      } else if (error?.message?.includes("Connection not available")) {
        errorMessage = "Network connection issue. Please refresh the page and try again.";
      } else if (error?.message?.includes("Recipient wallet address not configured")) {
        errorMessage = "Payment configuration error. Please contact support.";
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setAlert({
        message: errorMessage,
        type: "error",
        open: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen md:flex-row">
      <div className="flex-1 p-4 md:p-6">
        <Header />
        <HotTickers />

        {alert.open && (
          <Alert
            color={alert.type === "success" ? "green" : "red"}
            className="mb-4 mt-4"
            onClose={() => setAlert({ ...alert, open: false })}
          >
            {alert.message}
          </Alert>
        )}

        <Card className="p-6 bg-gray border border-gray-700 rounded-lg mt-4">
          <div className="flex justify-between items-center mb-2">
            <Typography
              variant="h4"
              className="text-white text-center md:text-left"
            >
              Create New Token Listing
            </Typography>
            
            {/* Devnet/Mainnet Toggle */}
            <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-lg border border-gray-600">
              <Typography variant="small" className={useDevnet ? "text-gray-400" : "text-white font-bold"}>
                Mainnet
              </Typography>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={useDevnet}
                  onChange={(e) => setUseDevnet(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
              <Typography variant="small" className={useDevnet ? "text-white font-bold" : "text-gray-400"}>
                Devnet
              </Typography>
            </div>
          </div>
          
          <Typography
            variant="small"
            className="text-gray-400 mb-6 text-center md:text-left"
          >
            List your token for 1 SOL {useDevnet && "(Testnet SOL)"}. {isMounted && !isConnected && "Please connect your wallet to proceed."}
          </Typography>
          
          {!isMounted ? (
            <div className="text-center py-8">
              <Typography variant="h6" className="text-gray-400 mb-4">
                Loading...
              </Typography>
            </div>
          ) : !isConnected ? (
            <div className="text-center py-8">
              <Typography variant="h6" className="text-gray-400 mb-4">
                Connect your Solana wallet to list your token
              </Typography>
            </div>
          ) : (
            <>
              {useDevnet && (
                <Alert color="blue" className="mb-4">
                  <Typography variant="small" className="font-medium">
                    🧪 Testing Mode: Using Devnet SOL
                  </Typography>
                  <Typography variant="small" className="mt-1">
                    Get free devnet SOL at: <a href="https://faucet.solana.com" target="_blank" rel="noopener noreferrer" className="underline">faucet.solana.com</a>
                  </Typography>
                  <Typography variant="small" className="mt-1 text-xs opacity-80">
                    Make sure your wallet is connected to Solana Devnet
                  </Typography>
                </Alert>
              )}
            <form onSubmit={formik.handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { name: "ticker", label: "Project Ticker" },
                { name: "name", label: "Project Name" },
                { name: "network", label: "Network" },
                { name: "contract", label: "Enter Contract Address" },
                { name: "chartKey", label: "Chart Key for Graph" },
                { name: "dexScreenerUrl", label: "Dexscreener URL" },
                { name: "launchDate", label: "Launch Date", type: "date" },
                { name: "logoUrl", label: "Project Logo URL" },
                { name: "youtubeId", label: "YouTube Video ID" },
              ].map(({ name, label, type = "text" }) => (
                <div key={name}>
                  <Input
                    color="white"
                    label={label}
                    type={type}
                    name={name}
                    value={formik.values[name as keyof typeof formik.values]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched[name as keyof typeof formik.values] &&
                    formik.errors[name as keyof typeof formik.values] && (
                      <Typography className="text-red-500 text-sm mt-1">
                        {formik.errors[name as keyof typeof formik.values]}
                      </Typography>
                    )}
                </div>
              ))}
            </div>

            <Typography variant="h6" className="mt-6 mb-2 text-white">
              Token Category
            </Typography>
            <Typography variant="small" className="text-gray-400 mb-3">
              Select the category that best describes your token
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <Select
                  label="Choose Category"
                  value={formik.values.category}
                  onChange={(value) => formik.setFieldValue("category", value)}
                  name="category"
                >
                  <Option value="AI">🤖 AI - Artificial Intelligence & Machine Learning</Option>
                  <Option value="Utility">🔧 Utility - Practical Use Cases & Services</Option>
                  <Option value="Blockchain">⛓️ Blockchain - Infrastructure & Protocols</Option>
                  <Option value="Meme">🎭 Meme - Community & Meme Coins</Option>
                  <Option value="GameFi">🎮 GameFi - Gaming & Play-to-Earn</Option>
                  <Option value="DeFi">💰 DeFi - Decentralized Finance</Option>
                  <Option value="NFT">🖼️ NFT - Non-Fungible Tokens</Option>
                  <Option value="Gaming">🕹️ Gaming - Traditional Gaming Tokens</Option>
                </Select>
                {formik.touched.category && formik.errors.category && (
                  <Typography className="text-red-500 text-sm mt-1">
                    {formik.errors.category}
                  </Typography>
                )}
              </div>

              <div>
                <Checkbox
                  color="light-green"
                  label="Is Project in Presale?"
                  checked={formik.values.presale}
                  onChange={(e) =>
                    formik.setFieldValue("presale", e.target.checked)
                  }
                  name="presale"
                />
              </div>
            </div>

            <Typography variant="h6" className="mt-6 mb-2 text-white">
              Project Description
            </Typography>
            <Textarea
              color="white"
              rows={4}
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.description && formik.errors.description && (
              <Typography className="text-red-500 text-sm mt-1">
                {formik.errors.description}
              </Typography>
            )}

            <Typography variant="h6" className="mt-6 mb-2 text-white">
              Project URLs
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                "buyUrl",
                "dexToolsUrl",
                "pumpFunUrl",
                "blockchainUrl",
                "cmcUrl",
                "cgUrl",
                "websiteUrl",
                "whitepaperUrl",
                "telegramUrl",
                "twitterUrl",
                "discordUrl",
                "youtubeUrl",
              ].map((name) => (
                <div key={name}>
                  <Input
                    color="white"
                    label={name.replace(/([A-Z])/g, " $1").trim()}
                    name={name as keyof typeof formik.values}
                    value={formik.values[name as keyof typeof formik.values]}
                    onChange={(e) => formik.handleChange(e)}
                    onBlur={(e) => formik.handleBlur(e)}
                  />
                  {formik.touched[name as keyof typeof formik.values] &&
                    formik.errors[name as keyof typeof formik.values] && (
                      <Typography className="text-red-500 text-sm mt-1">
                        {formik.errors[name as keyof typeof formik.values]}
                      </Typography>
                    )}
                </div>
              ))}
            </div>

            {/* Wallet Network Warning */}
            {isMounted && isConnected && (
              <Alert 
                color="amber" 
                className="mt-4"
                icon={
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-6 w-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                }
              >
                <Typography className="font-medium">
                  Important: Make sure your Phantom wallet is connected to <strong>{useDevnet ? 'Devnet' : 'Mainnet-Beta'}</strong>
                </Typography>
                <Typography variant="small" className="mt-1 opacity-80">
                  To switch networks in Phantom: Settings → Network → {useDevnet ? 'Devnet' : 'Mainnet-Beta'}
                </Typography>
              </Alert>
            )}

            <Button
              type="submit"
              className="bg-tickerGreen hover:bg-tickerGreenHover mt-6 w-full"
              disabled={isSubmitting || !isConnected}
            >
              {isSubmitting ? "Processing..." : `Pay 1 ${useDevnet ? 'Devnet ' : ''}SOL & List Token`}
            </Button>
          </form>
            </>
          )}
        </Card>
        <Footer />
      </div>
    </div>
  );
}
