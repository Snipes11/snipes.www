/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { Input, Select, Option } from "@material-tailwind/react";
import { number, object, string } from "yup";
import { useFormik } from "formik";
import { GetAlert } from "../ui/GetAlert";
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
import { FaRocket, FaClock, FaCheckCircle } from "react-icons/fa";

type AlertState = {
  message: string;
  type: "error" | "success";
  open: boolean;
};

export default function FormPayAds({
  affiliate_uuid,
}: {
  affiliate_uuid: string;
}) {
  const [alert, setAlert] = useState<AlertState>({
    message: "",
    type: "success",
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
      await handlePayment(values);
    },
  });

  async function handlePayment(values: FormPayTrendingInterface) {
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
          const transactionSignature = await handleTransaction(values.amount);

          if (transactionSignature) {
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

      {/* Step 1: Select Token */}
      <div className="bg-[#1C1C22] border border-gray-700/60 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-orange-500/30">1</div>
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
      </div>

      {/* Step 2: Choose Duration */}
      <div className="bg-[#1C1C22] border border-gray-700/60 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-orange-500/30">2</div>
            <h3 className="text-white font-bold text-lg">Choose Boost Duration</h3>
            {hasSelectedDuration && <FaCheckCircle className="text-green-500 ml-auto" />}
          </div>
          <p className="text-gray-400 text-sm mb-6">Select how long you want your token to be featured in trending</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            {boostOptions.map((option: any) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  handleBoostDurationChange(option.label);
                  formik.setFieldValue("amount", option.amount);
                }}
                className={`relative p-5 rounded-xl border-2 transition-all duration-200 hover:scale-105 focus:outline-none ${
                  formik.values.amount === option.amount
                    ? 'border-orange-500 bg-gradient-to-b from-orange-500/20 to-orange-500/5 shadow-lg shadow-orange-500/20'
                    : 'border-gray-700 bg-gray-800/40 hover:border-orange-400/50 hover:bg-gray-800/60'
                }`}
              >
                {option.label === '1 day' && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-0.5 rounded-full shadow-lg whitespace-nowrap">
                      🔥 Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center pt-1">
                  <FaClock className={`text-2xl mx-auto mb-2 ${ option.label === '1 day' ? 'text-orange-400' : 'text-gray-400'}`} />
                  <p className="text-white font-bold text-base">{option.label}</p>
                  <p className="text-orange-400 font-black text-2xl mt-2">{option.amount}</p>
                  <p className="text-gray-400 text-xs font-medium">SOL</p>
                </div>
              </button>
            ))}
          </div>

          {getBoostEndDate() && (
            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-sm text-gray-300">
                <FaClock className="inline mr-2 text-tickerGreen" />
                Your boost will be active until: <span className="text-white font-semibold">{getBoostEndDate()}</span>
              </p>
            </div>
          )}

          {formik.touched.boost_end_timestamp && formik.errors.boost_end_timestamp && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.boost_end_timestamp}</p>
          )}
      </div>

      {/* Step 3: Payment Network */}
      <div className="bg-[#1C1C22] border border-gray-700/60 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-orange-500/30">3</div>
            <h3 className="text-white font-bold text-lg">Payment Network</h3>
          </div>
          <p className="text-gray-400 text-sm mb-4">Solana network for fast and low-cost transactions</p>
          
          <div className="flex gap-4">
            <div className="flex-1 p-4 rounded-xl border-2 border-purple-500/60 bg-gradient-to-r from-purple-500/10 to-violet-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <img src={solLogo} alt="Solana" className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold">Solana</p>
                  <p className="text-gray-400 text-xs">Fast &amp; Low Fees</p>
                </div>
                <span className="bg-green-500/20 text-green-400 border border-green-500/40 text-xs font-bold px-2.5 py-1 rounded-full">✓ Active</span>
              </div>
            </div>
          </div>

          {formik.touched.currency && formik.errors.currency && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.currency}</p>
          )}
      </div>

      {/* Final Summary and Payment */}
      {hasSelectedToken && hasSelectedDuration && (
        <div className="rounded-xl border-2 border-orange-500/60 bg-gradient-to-b from-orange-500/10 to-transparent p-6">
          <h3 className="text-white font-bold text-base mb-4 flex items-center gap-2">
            <FaCheckCircle className="text-green-400" /> Order Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Token</span>
              <span className="text-white font-semibold text-sm">{selectedToken}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Duration</span>
              <span className="text-white font-semibold text-sm">
                {boostOptions.find((opt: any) => opt.amount === formik.values.amount)?.label || '—'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm">Network</span>
              <span className="text-white font-semibold text-sm">Solana</span>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent my-1"></div>
            <div className="flex justify-between items-center">
              <span className="text-white font-bold">Total</span>
              <span className="text-orange-400 font-black text-xl">{formik.values.amount} SOL</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      {isConnected ? (
        <button
          type="button"
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg text-white transition-all duration-200 focus:outline-none ${
            formik.isSubmitting || loading || !hasSelectedToken || !hasSelectedDuration || !isSolanaNetwork
              ? 'bg-gray-700 cursor-not-allowed opacity-60'
              : 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] cursor-pointer'
          }`}
          disabled={formik.isSubmitting || loading || !hasSelectedToken || !hasSelectedDuration || !isSolanaNetwork}
          onClick={async (e) => {
            e.preventDefault();
            if (!formik.isValid) {
              formik.setTouched({
                chain_id: true,
                coin_name: true,
                pair_address: true,
                amount: true,
                currency: true,
                boost_end_timestamp: true,
              });
              return;
            }
            await formik.handleSubmit();
          }}
        >
          {formik.isSubmitting || loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Processing Transaction...</span>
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
              Boost Now &mdash; {formik.values.amount} {formik.values.currency}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => open()}
          className="w-full py-4 px-6 rounded-xl font-bold text-lg text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg shadow-purple-500/30 hover:scale-[1.02] transition-all duration-200 cursor-pointer"
        >
          Connect Wallet to Continue
        </button>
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
