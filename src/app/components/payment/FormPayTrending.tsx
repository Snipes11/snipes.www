/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { Input, Button, Select, Option, Card, CardBody, Chip } from "@material-tailwind/react";
import { number, object, string } from "yup";
import { useFormik } from "formik";
import { GetAlert } from "../ui/GetAlert";
import { GetAlertInterface } from "@/app/interface/GetAlert.interface";
import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import {
  useAppKitConnection,
  type Provider,
} from "@reown/appkit-adapter-solana/react";
import FormPayTrendingInterface from "@/app/interface/FormPayTrending.interface";
import usePrices from "@/app/utils/usePrices";
import useCreateTrending from "@/app/utils/useCreateTrending";
import InputFetchPairs from "../ui/InputFetchPairs";
import { useSolTransaction } from "@/app/utils/useSolTransaction";
import { FaRocket, FaFire, FaClock, FaCheckCircle } from "react-icons/fa";

export default function FormPayAds({
  affiliate_uuid,
}: {
  affiliate_uuid: string;
}) {
  const [alert, setAlert] = useState<GetAlertInterface>({
    message: "",
    type: "",
    open: false,
  });
  const [currentNetwork, setCurrentNetwork] = useState<
    "eip155" | "solana" | null
  >("solana");
  const { address, isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider<Provider>("solana"); // Use "solana" string literal
  const { createTrending } = useCreateTrending();
  const { tickersPrices = [], tickersLoading } = usePrices();
  const { connection } = useAppKitConnection();
  const ethLogo = "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg";
  const solLogo = "https://cdn.worldvectorlogo.com/logos/solana.svg";
  const { handleTransaction, loading, error, success } = useSolTransaction(
    walletProvider,
    connection
  );

  const formSchema = object({
    chain_id: string().required("Chain ID is required"),
    coin_name: string().required("Coin Name is required"),
    pair_address: string().required("Pair Address is required"),
    amount: number().min(0.00001, "Amount must be greater than 0").required("Amount is required"),
    currency: string().required("Currency is required"),
    boost_end_timestamp: number().min(1, "Boost duration is required").required("Boost End Timestamp is required"),
  });

  const formik = useFormik<FormPayTrendingInterface>({
    initialValues: {
      chain_id: "",
      coin_name: "",
      pair_address: "",
      amount: 0,
      currency: "SOL",
      boost_end_timestamp: 0,
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      console.log("Form submitted with values:", values);
      await handlePayment(values);
    },
  });

  async function handlePayment(values: FormPayTrendingInterface) {
    console.log("=== HANDLE PAYMENT CALLED ===");
    console.log("Values:", values);
    console.log("Address:", address);
    console.log("isConnected:", isConnected);
    console.log("walletProvider:", walletProvider ? "Available" : "NOT AVAILABLE");
    console.log("walletProvider.publicKey:", walletProvider?.publicKey?.toString() || "NOT FOUND");
    
    if (!address || !isConnected) {
      setAlert({
        message: "No wallet connected",
        type: "error",
        open: true,
      });
      return;
    }

    if (!walletProvider) {
      setAlert({
        message: "Wallet provider not available. Please reconnect your wallet.",
        type: "error",
        open: true,
      });
      return;
    }

    if (values.amount <= 0) {
      setAlert({
        message: "Please select a duration for the boost",
        type: "error",
        open: true,
      });
      return;
    }

    if (!connection) {
      setAlert({
        message: "Solana connection not available. Please refresh the page and try again.",
        type: "error",
        open: true,
      });
      return;
    }

    try {
      switch (currentNetwork) {
        case "solana":
          if (!walletProvider?.publicKey) {
            throw new Error("Wallet not properly connected. Please try reconnecting.");
          }
          console.log("=== CALLING HANDLE TRANSACTION ===");
          console.log("Amount:", values.amount);
          console.log("Connection:", connection);
          console.log("WalletProvider:", walletProvider);
          const transactionSignature = await handleTransaction(values.amount);
          console.log("Transaction signature received:", transactionSignature);

          if (transactionSignature) {
            console.log("Sending boost data to backend:", {
              chain_id: values.chain_id,
              pair_address: values.pair_address,
              wallet_address: walletProvider.publicKey.toString(),
              amount: values.amount,
              currency: values.currency,
              boost_end_timestamp: new Date(
                Number(values.boost_end_timestamp)
              ).toISOString(),
              txhash: transactionSignature,
              affiliate_uuid: affiliate_uuid || null,
            });

            const response = await createTrending({
              chain_id: values.chain_id,
              pair_address: values.pair_address,
              wallet_address: walletProvider.publicKey.toString(),
              amount: values.amount,
              currency: values.currency,
              boost_end_timestamp: new Date(
                Number(values.boost_end_timestamp)
              ).toISOString(),
              txhash: transactionSignature,
              affiliate_uuid: affiliate_uuid || null,
            });

            console.log("Backend response:", response);

            if (response.status === 200) {
              setAlert({
                message: "Boost successfully created! Your token will appear in trending section shortly.",
                type: "success",
                open: true,
              });
              
              // Reset form after success
              setTimeout(() => {
                formik.resetForm();
              }, 2000);
            } else {
              throw new Error("Failed to create the boost.");
            }
          } else {
            setAlert({
              message: "Payment failed, please try again.",
              type: "error",
              open: true,
            });
          }
          return;

        case "eip155":
          // await handleEthereumTransaction(values);
          return;

        default:
          setAlert({
            message: "Unsupported network",
            type: "error",
            open: true,
          });
      }
    } catch (error: any) {
      console.error("Boost creation error:", error);
      
      let errorMessage = "Failed to create boost. ";
      
      if (error.response?.data?.error) {
        errorMessage += error.response.data.error;
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += "Please check your backend is running and try again.";
      }
      
      setAlert({
        message: errorMessage,
        type: "error",
        open: true,
      });
    }
  }

  const handleBoostDurationChange = (value: string) => {
    const durations: { [key: string]: number } = {
      "12 hours": 12 * 60 * 60 * 1000,
      "1 day": 24 * 60 * 60 * 1000,
      "7 days": 7 * 24 * 60 * 60 * 1000,
    };

    const timestamp = Date.now() + (durations[value] || 0);
    formik.setFieldValue("boost_end_timestamp", timestamp);
  };

  // Handle boost options - find the correct price for the selected network
  const boostOptions = (tickersPrices || []).map((option: any) => {
    // Handle both array format (with chainId) and object format
    let price = 0;
    const networkIndex = currentNetwork === "eip155" ? "1" : "0";
    
    if (Array.isArray(option.prices)) {
      const priceObj = option.prices.find((p: any) => p.chainId === networkIndex) || option.prices[0];
      price = priceObj?.price || 0;
    } else if (option.prices && option.prices[networkIndex]) {
      price = option.prices[networkIndex].price || 0;
    }
    
    return {
      label:
        option.hours === 12
          ? "12 hours"
          : option.hours === 24
          ? "1 day"
          : "7 days",
      value: option.hours,
      amount: price,
    };
  });

  if (tickersLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        <p className="ml-4 text-gray-400">Loading boost options...</p>
      </div>
    );
  }

  const getBoostEndDate = () => {
    if (!formik.values.boost_end_timestamp || formik.values.boost_end_timestamp === 0) return null;
    return new Date(formik.values.boost_end_timestamp).toLocaleString();
  };

  const selectedToken = formik.values.coin_name;
  const hasSelectedToken = formik.values.pair_address.length > 0;
  const hasSelectedDuration = formik.values.amount > 0 && formik.values.boost_end_timestamp > 0;
  
  // Check if the selected token is on Solana network
  const isSolanaNetwork = formik.values.chain_id === "solana" || 
                          formik.values.chain_id === "sol" || 
                          !formik.values.chain_id; // Allow if no chain_id yet

  // Debug wallet connection
  console.log("Wallet Connection Status:", {
    isConnected,
    address,
    hasWalletProvider: !!walletProvider,
    walletPublicKey: walletProvider?.publicKey?.toString(),
    hasConnection: !!connection,
    connectionEndpoint: (connection as any)?._rpcEndpoint || "unknown"
  });
  
  // Debug form values
  console.log("Form Values:", {
    chain_id: formik.values.chain_id,
    pair_address: formik.values.pair_address,
    coin_name: formik.values.coin_name,
    amount: formik.values.amount,
    hasSelectedToken,
    hasSelectedDuration,
    isSolanaNetwork
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6">
      {/* Wallet Connection Warning */}
      {isConnected && !walletProvider && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-yellow-500 text-2xl">⚠️</div>
            <div>
              <h3 className="text-yellow-500 font-bold mb-1">Wallet Provider Not Detected</h3>
              <p className="text-gray-300 text-sm">
                Your wallet appears connected but the provider is not available. 
                Try disconnecting and reconnecting your wallet, or refresh the page.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Devnet Network Warning */}
      {isConnected && walletProvider && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-blue-500 text-2xl">🔵</div>
            <div>
              <h3 className="text-blue-500 font-bold mb-1">Devnet Mode Active</h3>
              <p className="text-gray-300 text-sm mb-2">
                Make sure your Phantom wallet is set to <strong className="text-white">Devnet</strong> to complete transactions:
              </p>
              <ol className="text-gray-300 text-xs space-y-1 ml-4 list-decimal">
                <li>Open Phantom wallet</li>
                <li>Click Settings (gear icon)</li>
                <li>Go to "Developer Settings"</li>
                <li>Enable "Testnet Mode"</li>
                <li>Select "Devnet" from dropdown</li>
                <li>Refresh this page and reconnect wallet</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Header with benefits */}
      <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/30 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <FaRocket className="text-orange-500 text-2xl mt-1 flex-shrink-0" />
          <div>
            <h3 className="text-white font-bold text-lg mb-2">Boost Your Token to Trending</h3>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• Featured in the Trending section on homepage</li>
              <li>• Increased visibility to thousands of users</li>
              <li>• Instant activation after payment</li>
              <li>• Choose boost duration from 12 hours to 7 days</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Step 1: Select Token */}
      <Card style={{ backgroundColor: '#1C1C22' }} className="border border-gray-700" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
        <CardBody placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center font-bold">1</div>
            <h3 className="text-white font-bold text-lg">Select Your Token</h3>
            {hasSelectedToken && <FaCheckCircle className="text-green-500 ml-auto" />}
          </div>
          <p className="text-gray-400 text-sm mb-4">Search and select the token you want to boost</p>
          <InputFetchPairs formik={formik} />
          
          {hasSelectedToken && (
            <div className="mt-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400">Selected Token</label>
                  <p className="text-white font-semibold">{selectedToken}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-400">Blockchain</label>
                  <p className="text-white font-mono text-sm">{formik.values.chain_id}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-400">Pair Address</label>
                  <p className="text-white font-mono text-xs break-all">{formik.values.pair_address}</p>
                </div>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Step 2: Choose Duration */}
      <Card style={{ backgroundColor: '#1C1C22' }} className="border border-gray-700" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
        <CardBody placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center font-bold">2</div>
            <h3 className="text-white font-bold text-lg">Choose Boost Duration</h3>
            {hasSelectedDuration && <FaCheckCircle className="text-green-500 ml-auto" />}
          </div>
          <p className="text-gray-400 text-sm mb-4">Select how long you want your token to be featured in trending</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {boostOptions.map((option: any) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  handleBoostDurationChange(option.label);
                  formik.setFieldValue("amount", option.amount);
                }}
                className={`p-4 rounded-lg border-2 transition-all hover:scale-105 ${
                  formik.values.amount === option.amount
                    ? 'border-orange-500 bg-orange-500/20'
                    : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                }`}
              >
                <div className="text-center">
                  <FaClock className="text-orange-500 text-2xl mx-auto mb-2" />
                  <p className="text-white font-bold text-lg">{option.label}</p>
                  <p className="text-orange-400 font-bold text-xl mt-2">{option.amount} SOL</p>
                  <p className="text-gray-400 text-xs mt-1">~${(option.amount * 100).toFixed(2)} USD</p>
                </div>
              </button>
            ))}
            
            {/* Dev test option */}
            <button
              type="button"
              onClick={() => {
                formik.setFieldValue("amount", 0.00001);
                formik.setFieldValue("boost_end_timestamp", Date.now() + 12 * 60 * 60 * 1000);
              }}
              className={`p-4 rounded-lg border-2 transition-all hover:scale-105 ${
                formik.values.amount === 0.00001
                  ? 'border-green-500 bg-green-500/20'
                  : 'border-gray-700 bg-gray-800/50 hover:border-green-500/50'
              }`}
            >
              <div className="text-center">
                <FaRocket className="text-green-500 text-2xl mx-auto mb-2" />
                <p className="text-white font-bold text-sm">DEV TEST</p>
                <p className="text-green-400 font-bold text-xl mt-2">0.00001 SOL</p>
                <p className="text-gray-400 text-xs mt-1">Testing only</p>
              </div>
            </button>
          </div>

          {getBoostEndDate() && (
            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm text-gray-300">
                <FaClock className="inline mr-2 text-blue-400" />
                Your boost will be active until: <span className="text-white font-semibold">{getBoostEndDate()}</span>
              </p>
            </div>
          )}

          {formik.touched.boost_end_timestamp && formik.errors.boost_end_timestamp && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.boost_end_timestamp}</p>
          )}
        </CardBody>
      </Card>

      {/* Step 3: Payment Network */}
      <Card style={{ backgroundColor: '#1C1C22' }} className="border border-gray-700" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
        <CardBody placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center font-bold">3</div>
            <h3 className="text-white font-bold text-lg">Payment Network</h3>
          </div>
          <p className="text-gray-400 text-sm mb-4">Solana network for fast and low-cost transactions</p>
          
          <div className="flex gap-4">
            <div className="flex-1 p-4 rounded-lg border-2 border-purple-500 bg-purple-500/20">
              <div className="flex items-center gap-3">
                <img src={solLogo} alt="Solana" className="w-8 h-8 rounded-full" />
                <div className="flex-1">
                  <p className="text-white font-bold">Solana</p>
                  <p className="text-gray-400 text-xs">Fast & Low Fees</p>
                </div>
                <Chip value="Active" className="bg-green-500" size="sm" />
              </div>
            </div>
          </div>

          {formik.touched.currency && formik.errors.currency && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.currency}</p>
          )}
        </CardBody>
      </Card>

      {/* Final Summary and Payment */}
      {hasSelectedToken && hasSelectedDuration && (
        <Card style={{ backgroundColor: '#1C1C22' }} className="border-2 border-orange-500" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
          <CardBody placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}}>
            <h3 className="text-white font-bold text-lg mb-4">Boost Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Token:</span>
                <span className="text-white font-semibold">{selectedToken}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Duration:</span>
                <span className="text-white font-semibold">
                  {boostOptions.find((opt: any) => opt.amount === formik.values.amount)?.label || 'DEV TEST'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Network:</span>
                <span className="text-white font-semibold">Solana</span>
              </div>
              <div className="h-px bg-gray-700 my-2"></div>
              <div className="flex justify-between items-center text-lg">
                <span className="text-gray-400">Total Cost:</span>
                <span className="text-orange-400 font-bold">{formik.values.amount} SOL</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Action Button */}
      {isConnected ? (
        <Button
          type="button"
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 w-full text-lg py-4 font-bold cursor-pointer"
          disabled={formik.isSubmitting || loading || !hasSelectedToken || !hasSelectedDuration || !isSolanaNetwork}
          placeholder=""
          onPointerEnterCapture={() => {}}
          onPointerLeaveCapture={() => {}}
          onClick={async (e) => {
            e.preventDefault();
            console.log("=== BOOST BUTTON CLICKED ===");
            console.log("Form valid:", formik.isValid);
            console.log("Form errors:", formik.errors);
            console.log("Form values:", formik.values);
            console.log("Wallet connected:", isConnected);
            console.log("Wallet provider:", walletProvider ? "Available" : "NOT AVAILABLE");
            console.log("Wallet publicKey:", walletProvider?.publicKey?.toString() || "NOT FOUND");
            
            if (!formik.isValid) {
              // Touch all fields to show errors
              formik.setTouched({
                chain_id: true,
                coin_name: true,
                pair_address: true,
                amount: true,
                currency: true,
                boost_end_timestamp: true,
              });
              console.log("Form is invalid, showing validation errors");
              return;
            }
            
            // Manually submit the form
            console.log("Form is valid, calling handleSubmit...");
            await formik.handleSubmit();
          }}
        >
          {formik.isSubmitting ? (
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Processing...</span>
            </div>
          ) : !isSolanaNetwork && hasSelectedToken ? (
            "Only Solana network is supported"
          ) : !hasSelectedToken ? (
            "Select a token to continue"
          ) : !hasSelectedDuration ? (
            "Choose boost duration"
          ) : (
            <span className="flex items-center justify-center gap-2">
              <FaRocket />
              Boost Now - {formik.values.amount} {formik.values.currency}
            </span>
          )}
        </Button>
      ) : (
        <Button 
          type="button"
          onClick={() => open()}
          className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 w-full text-lg py-4 font-bold cursor-pointer" 
          placeholder="" 
          onPointerEnterCapture={() => {}} 
          onPointerLeaveCapture={() => {}}
        >
          Connect Wallet to Continue
        </Button>
      )}
      {alert.open && (
        <GetAlert
          message={alert.message}
          type={alert.type}
          setOpen={(value: boolean) =>
            setAlert((prev) => ({ ...prev, open: value }))
          }
        />
      )}
    </form>
  );
}
