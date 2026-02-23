/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { Input, Button, Textarea, Card, Typography, Select, Option, Checkbox } from "@material-tailwind/react";
import { object, string, boolean } from "yup";
import { useFormik } from "formik";
import { GetAlert } from "../ui/GetAlert";
import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import {
  useAppKitConnection,
  type Provider,
} from "@reown/appkit-adapter-solana/react";
import { useSolTransaction } from "@/app/utils/useSolTransaction";
import { FaPlus, FaTrash, FaUpload } from "react-icons/fa";
import axios from "axios";

interface SocialLink {
  type: string;
  url: string;
}

interface AdditionalLink {
  name: string;
  url: string;
}

const FIXED_PRICE_SOL = 0.5;

export default function FormPayTokenInfo({
  affiliate_uuid,
}: {
  affiliate_uuid: string;
}) {
  const [alert, setAlert] = useState<{
    message: string;
    type: "error" | "success";
    open: boolean;
  }>({
    message: "",
    type: "success",
    open: false,
  });

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [additionalLinks, setAdditionalLinks] = useState<AdditionalLink[]>([]);
  const [lockedAddresses, setLockedAddresses] = useState<string[]>([]);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [headerFile, setHeaderFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [headerPreview, setHeaderPreview] = useState<string | null>(null);

  const { address, isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider<Provider>("solana");
  const { connection } = useAppKitConnection();
  const { handleTransaction, loading, error } = useSolTransaction(
    walletProvider,
    connection
  );

  const formSchema = object({
    chain: string().required("Chain is required"),
    token_address: string().required("Token address is required"),
    description: string()
      .min(50, "Description must be at least 50 characters")
      .required("Description is required"),
    supply_description: string().optional(),
    terms_verified: boolean().oneOf([true], "You must confirm data is verifiable"),
    terms_reject: boolean().oneOf([true], "You must accept platform terms"),
    terms_refund: boolean().oneOf([true], "You must accept the refund policy"),
  });

  const formik = useFormik({
    initialValues: {
      chain: "solana",
      token_address: "",
      description: "",
      supply_description: "",
      terms_verified: false,
      terms_reject: false,
      terms_refund: false,
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      await handlePayment(values);
    },
  });

  const addSocialLink = (type: string) => {
    setSocialLinks([...socialLinks, { type, url: "" }]);
  };

  const updateSocialLink = (index: number, url: string) => {
    const updated = [...socialLinks];
    updated[index].url = url;
    setSocialLinks(updated);
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const addAdditionalLink = () => {
    setAdditionalLinks([...additionalLinks, { name: "", url: "" }]);
  };

  const updateAdditionalLink = (index: number, field: 'name' | 'url', value: string) => {
    const updated = [...additionalLinks];
    updated[index][field] = value;
    setAdditionalLinks(updated);
  };

  const removeAdditionalLink = (index: number) => {
    setAdditionalLinks(additionalLinks.filter((_, i) => i !== index));
  };

  const addLockedAddress = () => {
    setLockedAddresses([...lockedAddresses, ""]);
  };

  const updateLockedAddress = (index: number, value: string) => {
    const updated = [...lockedAddresses];
    updated[index] = value;
    setLockedAddresses(updated);
  };

  const removeLockedAddress = (index: number) => {
    setLockedAddresses(lockedAddresses.filter((_, i) => i !== index));
  };

  const handleImageUpload = (file: File, type: 'icon' | 'header') => {
    if (file.size > 4.5 * 1024 * 1024) {
      setAlert({
        message: "File size must be less than 4.5MB",
        type: "error",
        open: true,
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'icon') {
        setIconFile(file);
        setIconPreview(reader.result as string);
      } else {
        setHeaderFile(file);
        setHeaderPreview(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  async function handlePayment(values: any) {
    if (!address || !isConnected) {
      setAlert({
        message: "No wallet connected",
        type: "error",
        open: true,
      });
      return;
    }

    if (!walletProvider?.publicKey) {
      setAlert({
        message: "Wallet not properly connected. Please try reconnecting.",
        type: "error",
        open: true,
      });
      return;
    }

    try {
      const transactionSignature = await handleTransaction(FIXED_PRICE_SOL);

      if (transactionSignature) {
        const formData = new FormData();
        formData.append('chain', values.chain);
        formData.append('token_address', values.token_address);
        formData.append('description', values.description);
        formData.append('supply_description', values.supply_description || '');
        formData.append('social_links', JSON.stringify(socialLinks));
        formData.append('additional_links', JSON.stringify(additionalLinks));
        formData.append('locked_addresses', JSON.stringify(lockedAddresses));
        formData.append('wallet_address', walletProvider.publicKey.toString());
        formData.append('amount', FIXED_PRICE_SOL.toString());
        formData.append('currency', 'SOL');
        formData.append('txhash', transactionSignature);
        formData.append('affiliate_uuid', affiliate_uuid || '');

        if (iconFile) {
          formData.append('icon', iconFile);
        }
        if (headerFile) {
          formData.append('header', headerFile);
        }

        const response = await axios.post("/api/token-info/submit", formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        if (response.status === 200) {
          setAlert({
            message: "Token info submitted successfully! Processing within 12 hours.",
            type: "success",
            open: true,
          });
          
          setTimeout(() => {
            formik.resetForm();
            setSocialLinks([]);
            setAdditionalLinks([]);
            setLockedAddresses([]);
            setIconFile(null);
            setHeaderFile(null);
            setIconPreview(null);
            setHeaderPreview(null);
          }, 2000);
        }
      } else {
        setAlert({
          message: "Payment failed, please try again.",
          type: "error",
          open: true,
        });
      }
    } catch (error: any) {
      setAlert({
        message: error.response?.data?.error || error.message || "Failed to submit",
        type: "error",
        open: true,
      });
    }
  }

  const socialLinkTypes = [
    { label: "Website", value: "website" },
    { label: "Docs", value: "docs" },
    { label: "X (Twitter)", value: "twitter" },
    { label: "Telegram", value: "telegram" },
    { label: "Discord", value: "discord" },
    { label: "TikTok", value: "tiktok" },
    { label: "Instagram", value: "instagram" },
    { label: "Farcaster", value: "farcaster" },
  ];

  const availableSocialTypes = socialLinkTypes.filter(
    type => !socialLinks.some(link => link.type === type.value)
  );

  return (
    <div className="w-full max-w-4xl mx-auto">
      {alert.open && (
        <div className="mb-4">
          <GetAlert 
            message={alert.message} 
            type={alert.type}
            setOpen={(value: boolean) =>
              setAlert((prev) => ({ ...prev, open: value }))
            }
          />
        </div>
      )}

      <form onSubmit={formik.handleSubmit}>
        <div className="space-y-6">
          {/* Chain & Token Address */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-white text-sm font-semibold mb-2 block">
                Chain *
              </label>
              <select
                value={formik.values.chain}
                onChange={(e) => formik.setFieldValue('chain', e.target.value)}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3"
              >
                <option value="solana">Solana</option>
                <option value="ethereum">Ethereum</option>
                <option value="bsc">BSC</option>
                <option value="polygon">Polygon</option>
              </select>
            </div>

            <div>
              <label className="text-white text-sm font-semibold mb-2 block">
                Token Address *
              </label>
              <input
                type="text"
                placeholder="0x0000000000000000000000000000000000000000"
                name="token_address"
                value={formik.values.token_address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3"
              />
              {formik.touched.token_address && formik.errors.token_address && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.token_address}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">
              Description *
            </label>
            <textarea
              placeholder="Project description. Plain text only. Emojis and multilines allowed. Description will be displayed on the pair details page."
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              rows={6}
              className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3"
            />
            {formik.touched.description && formik.errors.description && (
              <p className="text-red-400 text-xs mt-1">{formik.errors.description}</p>
            )}
            <p className="text-gray-400 text-xs mt-1">{formik.values.description.length} characters</p>
          </div>

          {/* Social Links */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-bold mb-4">Links</h3>
            
            <div className="space-y-3 mb-4">
              {socialLinks.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Enter ${link.type} URL`}
                    value={link.url}
                    onChange={(e) => updateSocialLink(index, e.target.value)}
                    className="flex-1 bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeSocialLink(index)}
                    className="bg-red-500 text-white px-4 rounded-lg hover:bg-red-600"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            {availableSocialTypes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {availableSocialTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => addSocialLink(type.value)}
                    className="border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 text-sm"
                  >
                    <FaPlus className="inline mr-2" /> Add {type.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Additional Links */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-bold mb-2">Additional Links</h3>
            <p className="text-gray-400 text-sm mb-4">
              Please provide additional links that don't fit into the above categories.
            </p>
            
            <div className="space-y-3 mb-4">
              {additionalLinks.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Link name"
                    value={link.name}
                    onChange={(e) => updateAdditionalLink(index, 'name', e.target.value)}
                    className="w-1/3 bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3"
                  />
                  <input
                    type="url"
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) => updateAdditionalLink(index, 'url', e.target.value)}
                    className="flex-1 bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeAdditionalLink(index)}
                    className="bg-red-500 text-white px-4 rounded-lg hover:bg-red-600"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addAdditionalLink}
              className="border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 text-sm"
            >
              <FaPlus className="inline mr-2" /> Add link
            </button>
          </div>

          {/* Images */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-bold mb-4">Images</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Icon */}
              <div>
                <h4 className="text-white font-semibold mb-2">Icon</h4>
                <p className="text-gray-400 text-xs mb-3">
                  1:1 aspect ratio (square, e.g. 100x100px or 500x500px)<br/>
                  min. image width: 100px<br/>
                  support formats: png, jpg, webp and gif<br/>
                  max. file size: 4.5MB
                </p>
                
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center">
                  {iconPreview ? (
                    <div>
                      <img src={iconPreview} alt="Icon" className="w-32 h-32 mx-auto rounded-lg mb-3 object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setIconFile(null);
                          setIconPreview(null);
                        }}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={(e) => e.target.files && handleImageUpload(e.target.files[0], 'icon')}
                        className="hidden"
                      />
                      <FaUpload className="mx-auto text-3xl text-gray-500 mb-2" />
                      <p className="text-gray-400">Upload image</p>
                    </label>
                  )}
                </div>
              </div>

              {/* Header */}
              <div>
                <h4 className="text-white font-semibold mb-2">Header</h4>
                <p className="text-gray-400 text-xs mb-3">
                  3:1 aspect ratio (rectangle, e.g. 600x200px or 1500x500px)<br/>
                  min. image width: 600px<br/>
                  support formats: png, jpg, webp and gif<br/>
                  max. file size: 4.5MB
                </p>
                
                <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center">
                  {headerPreview ? (
                    <div>
                      <img src={headerPreview} alt="Header" className="w-full h-24 object-cover rounded-lg mb-3" />
                      <button
                        type="button"
                        onClick={() => {
                          setHeaderFile(null);
                          setHeaderPreview(null);
                        }}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={(e) => e.target.files && handleImageUpload(e.target.files[0], 'header')}
                        className="hidden"
                      />
                      <FaUpload className="mx-auto text-3xl text-gray-500 mb-2" />
                      <p className="text-gray-400">Upload image</p>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Locked Supply */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-white text-lg font-bold mb-2">Locked Supply (Optional)</h3>
            <p className="text-gray-400 text-sm mb-4">
              Locked Supply refers to the portion of a cryptocurrency's total supply that is not available for trading or circulation.
            </p>
            
            <h4 className="text-white font-semibold mb-2">Locked Addresses</h4>
            <p className="text-gray-400 text-xs mb-3">
              Provide an optional list of addresses with locked tokens. Burn addresses are checked automatically.
            </p>

            <div className="space-y-3 mb-4">
              {lockedAddresses.map((addr, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="0x..."
                    value={addr}
                    onChange={(e) => updateLockedAddress(index, e.target.value)}
                    className="flex-1 bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeLockedAddress(index)}
                    className="bg-red-500 text-white px-4 rounded-lg hover:bg-red-600"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addLockedAddress}
              className="border border-gray-600 text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-700 text-sm mb-4"
            >
              <FaPlus className="inline mr-2" /> Add address
            </button>

            <h4 className="text-white font-semibold mb-2">Supply Description</h4>
            <textarea
              placeholder="Provide a brief explanation of why and how supply is locked"
              name="supply_description"
              value={formik.values.supply_description}
              onChange={formik.handleChange}
              rows={3}
              className="w-full bg-gray-900 text-white border border-gray-700 rounded-lg px-4 py-3"
            />
          </div>

          {/* Order Summary */}
          <div className="bg-gradient-to-r from-purple-900 to-blue-900 border-2 border-purple-500 rounded-lg p-6">
            <h3 className="text-white text-xl font-bold mb-4">Order Summary</h3>
            
            <div className="bg-gray-900/50 rounded-lg p-4 mb-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-white font-semibold">Enhanced Token Info</p>
                  <p className="text-gray-400 text-xs mt-1">
                    ETA: Submission will be verified. Average processing time after receiving payment is less than 15 minutes.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-green-400 font-bold text-xl">{FIXED_PRICE_SOL} SOL</p>
                  <p className="text-gray-400 text-sm">Wallet payment only</p>
                </div>
              </div>
              <div className="border-t border-gray-700 pt-3 mt-3">
                <p className="text-center text-gray-300">Payment: <span className="font-bold">{FIXED_PRICE_SOL} SOL via Wallet</span></p>
              </div>
            </div>

            {/* Terms */}
            <div className="space-y-3 mb-6">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formik.values.terms_verified}
                  onChange={(e) => formik.setFieldValue('terms_verified', e.target.checked)}
                  className="mt-1"
                />
                <span className="text-white text-sm">
                  I understand that all supplied data must be verifiable through official channels such as website and socials.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formik.values.terms_reject}
                  onChange={(e) => formik.setFieldValue('terms_reject', e.target.checked)}
                  className="mt-1"
                />
                <span className="text-white text-sm">
                  I understand and accept that the platform reserves the right to reject or modify the provided information.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formik.values.terms_refund}
                  onChange={(e) => formik.setFieldValue('terms_refund', e.target.checked)}
                  className="mt-1"
                />
                <span className="text-white text-sm">
                  By completing this purchase, I confirm that I've read and agree to the Refund Policy.
                </span>
              </label>
            </div>

            {!isConnected ? (
              <button
                type="button"
                onClick={() => open()}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-4 rounded-lg text-lg"
              >
                Connect Wallet to Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || !formik.isValid || !formik.values.terms_verified || !formik.values.terms_reject || !formik.values.terms_refund}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-4 rounded-lg text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : `Order Now`}
              </button>
            )}

            {error && (
              <p className="text-red-400 text-sm text-center mt-4">{error}</p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
