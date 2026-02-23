/* eslint-disable @next/next/no-img-element */
"use client";
import {
  Input,
  Button,
  Select,
  Option,
  Textarea,
} from "@material-tailwind/react";
import { number, object, string } from "yup";
import { useFormik } from "formik";
import { useState } from "react";
import FormPayAdsInterface from "@/app/interface/FormPayAds.interface";
import { GetAlert } from "../ui/GetAlert";
import { GetAlertInterface } from "@/app/interface/GetAlert.interface";
import useCreateAd from "@/app/utils/useCreateAd";
import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import {
  useAppKitConnection,
  type Provider,
} from "@reown/appkit-adapter-solana/react";
import usePrices from "@/app/utils/usePrices";
import { useSolTransaction } from "@/app/utils/useSolTransaction";

export default function FormPayAds({
  affiliate_uuid,
}: {
  affiliate_uuid: string;
}) {
  const [charCount, setCharCount] = useState<number>(0);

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
  const { createAd } = useCreateAd();
  const { adsPrices = [], adsLoading } = usePrices();
  const { connection } = useAppKitConnection();
  const { walletProvider } = useAppKitProvider<Provider>("solana"); // Use "solana" string literal
  const ethLogo = "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg";
  const solLogo = "https://cdn.worldvectorlogo.com/logos/solana.svg";
  const { handleTransaction, loading, error, success } = useSolTransaction(
    walletProvider,
    connection
  );

  const formSchema = object({
    title: string().min(3).required("Title is required"),
    description: string().min(10).max(255).required("Description is required"),
    target_url: string().url().min(3).required("Target URL is required"),
    image_url: string().url().min(3).required("Image URL is required"),
    placement_type: string().required("Placement Type is required"),
    amount: number().required("Amount is required"),
    currency: string().required("Currency is required"),
    end_timestamp: string().required("End Timestamp is required"),
  });

  const formik = useFormik<FormPayAdsInterface>({
    initialValues: {
      title: "",
      description: "",
      target_url: "",
      image_url: "",
      placement_type: null,
      amount: 0,
      currency: "SOL",
      end_timestamp: "",
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      console.log("values", values);
      await handlePayment(values);
    },
  });

  async function handlePayment(values: FormPayAdsInterface) {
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

    try {
      switch (currentNetwork) {
        case "solana":
          if (!walletProvider?.publicKey) {
            throw new Error("Wallet not properly connected. Please try reconnecting.");
          }
          const transactionSignature = await handleTransaction(values.amount);

          if (transactionSignature) {
            const response = await createAd({
              title: values.title,
              description: values.description,
              target_url: values.target_url,
              image_url: values.image_url,
              placement_type: values.placement_type,
              wallet_address: walletProvider.publicKey.toString(),
              amount: Number(values.amount),
              currency: values.currency,
              end_timestamp: new Date(
                Number(values.end_timestamp)
              ).toISOString(),
              txhash: transactionSignature,
              affiliate_uuid: affiliate_uuid || null,
            });

            if (response.status === 200) {
              setAlert({
                message: "Transaction sent successfully !",
                type: "success",
                open: true,
              });
            } else {
              throw new Error("Transaction failed.");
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
      console.error("Payment error:", error);
      setAlert({
        message: error?.message || "An unexpected error occurred. Please try again.",
        type: "error",
        open: true,
      });
    }
  }

  const handleBannerButtonClick = (placement: string) => {
    formik.setFieldValue("placement_type", placement);
  };

  const handleBoostDurationChange = (value: string) => {
    const durations: { [key: string]: number } = {
      "12 hours": 12 * 60 * 60 * 1000,
      "1 day": 24 * 60 * 60 * 1000,
      "7 days": 7 * 24 * 60 * 60 * 1000,
    };

    const timestamp = Date.now() + (durations[value] || 0);
    formik.setFieldValue("end_timestamp", timestamp);
  };

  const boostOptions = adsPrices?.map((option) => ({
    label:
      option.hours === 12
        ? "12 hours"
        : option.hours === 24
        ? "1 day"
        : "7 days",
    value: option.hours,
    amount: option.prices[currentNetwork === "eip155" ? "1" : "0"].price,
  }));

  if (adsLoading) {
    return <p>Loading...</p>;
  }

  return (
    <form onSubmit={formik.handleSubmit}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <Input
            color="white"
            label="Enter a Friendly Campaign Name"
            name="title"
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.title && formik.errors.title && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.title}</p>
          )}
        </div>
        <div>
          <Textarea
            color="white"
            placeholder="Write a description of your campaign"
            name="description"
            value={formik.values.description}
            onChange={(e) => {
              // Mets à jour le comptage des caractères et la valeur de formik
              setCharCount(e.target.value.length);
              formik.handleChange(e);
            }}
            onBlur={formik.handleBlur}
          />
          <div>{charCount}/255</div>
          {formik.touched.description && formik.errors.description && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.description}
            </p>
          )}
        </div>

        <div>
          <Input
            color="white"
            label="Enter Banner URL"
            name="image_url"
            value={formik.values.image_url}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />
          {formik.touched.image_url && formik.errors.image_url && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.image_url}
            </p>
          )}
        </div>

        <div>
          <Input
            color="white"
            label="Enter Target URL"
            name="target_url"
            value={formik.values.target_url}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
          />

          {formik.touched.target_url && formik.errors.target_url && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.target_url}
            </p>
          )}
        </div>
      </div>

      {/* Select the placement of the ad */}
      <div className="mt-6">
        <p className="text-sm text-white mb-2">
          Choose where you want to show the ad
        </p>
        <div className="flex gap-4">
          <Button
            variant={
              formik.values.placement_type === "top" ? "filled" : "outlined"
            }
            color="green"
            onClick={() => handleBannerButtonClick("top")}
            className="w-full"
          >
            Top Banner - 1500x200
          </Button>
          <Button
            variant={
              formik.values.placement_type === "bottom" ? "filled" : "outlined"
            }
            color="green"
            onClick={() => handleBannerButtonClick("bottom")}
            className="w-full"
          >
            Bottom Banner - 125x125
          </Button>
        </div>
        {formik.touched.placement_type && formik.errors.placement_type && (
          <p className="text-red-500 text-sm mt-1">
            {formik.errors.placement_type}
          </p>
        )}
      </div>

      {/* Select the duration of the ad */}
      <div className="mt-6">
        <Select
          label="Boost Duration"
          onChange={(value) => handleBoostDurationChange(value as string)}
          name="end_timestamp"
          onBlur={() => formik.setFieldTouched("end_timestamp", true)}
        >
          {boostOptions?.map((option: any) => (
            <Option
              key={option.label}
              onClick={() => formik.setFieldValue("amount", option.amount)}
              value={option.value}
            >
              {option.label}
            </Option>
          ))}
          <Option
            value="0.00001"
            onClick={() => formik.setFieldValue("amount", 0.00001)}
          >
            DEV TEST : 0.00001
          </Option>
        </Select>

        {formik.touched.end_timestamp && formik.errors.end_timestamp && (
          <p className="text-red-500 text-sm mt-1">
            {formik.errors.end_timestamp}
          </p>
        )}
      </div>

      {/* Select Crypto Currency to pay with */}
      <div className="mt-6">
        <p className="text-sm text-white mb-2">
          Current network for payment : (Solana only for now)
        </p>
        <div className="flex gap-4">
          <Button
            style={{
              backgroundImage:
                currentNetwork === "solana"
                  ? "radial-gradient( #A54EF3, #36E4A4, #8C8CFF)"
                  : "radial-gradient(#3C3CFF, #8C8CFF, #A6CCF5)",
              backgroundSize: "400% 400%",
            }}
            className="flex items-center gap-2 transition-all border-2 border-white bg-opacity-90 scale-105"
          >
            <img
              src={currentNetwork === "eip155" ? ethLogo : solLogo}
              alt={currentNetwork}
              className="w-4 h-4 rounded-full"
            />
            {currentNetwork.toUpperCase()}
          </Button>
        </div>
      </div>

      {formik.touched.currency && formik.errors.currency && (
        <p className="text-red-500 text-sm mt-1">{formik.errors.currency}</p>
      )}

      {isConnected ? (
        <Button
          type="submit"
          className="mt-6 w-full"
          style={{ backgroundColor: '#5EC222', color: 'white' }}
          onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = '#46961B'}
          onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = '#5EC222'}
          disabled={formik.isSubmitting}
        >
          Proceed To Payment{" "}
          {formik.values.amount > 0
            ? formik.values.amount + " " + formik.values.currency
            : ""}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={() => open()}
          className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 mt-6 w-full cursor-pointer"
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
