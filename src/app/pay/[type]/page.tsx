"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import FormPayAds from "@/app/components/payment/FormPayAds";
import FormPayTrending from "@/app/components/payment/FormPayTrending";
import FormPayTokenInfo from "@/app/components/payment/FormPayTokenInfo";
import TokenInfoLanding from "@/app/components/payment/TokenInfoLanding";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import { useAffiliate } from "@/app/utils/useAffiliate";

const PAGE_META: Record<string, { title: string; description: string }> = {
  trending: {
    title: "Boost Ticker to Trending",
    description: "Feature your token in the trending section and increase visibility",
  },
  ads: {
    title: "Promote Your Advertisement",
    description: "Display your advertisement to thousands of users",
  },
  "token-info": {
    title: "Enhanced Token Info",
    description: "Update your token with accurate info, socials, and stand out from the crowd",
  },
};

export default function PayClient() {
  const params = useParams<{ type?: string }>();
  const affiliate_uuid = useAffiliate();
  const type = params.type as string;
  const router = useRouter();
  const [showTokenInfoForm, setShowTokenInfoForm] = useState(false);

  if (!type || !PAGE_META[type]) {
    router.push("/");
    return null;
  }

  const meta = PAGE_META[type];

  return (
    <div style={{ backgroundColor: "#0C0C0D" }} className="text-white min-h-screen">
      <Header />

      <div className="max-w-2xl mx-auto px-4 py-8">
        {type !== "token-info" && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">{meta.title}</h1>
            <p className="text-gray-400 text-sm mt-1">{meta.description}</p>
          </div>
        )}

        <div className="bg-[#1C1C22] border border-gray-700/60 rounded-2xl p-6">
          {type === "token-info" && !showTokenInfoForm && (
            <TokenInfoLanding onStartOrder={() => setShowTokenInfoForm(true)} />
          )}
          {type === "token-info" && showTokenInfoForm && (
            <>
              <h1 className="text-2xl font-bold text-white mb-1">Enhanced Token Info  Order Form</h1>
              <p className="text-gray-400 text-sm mb-6">Fill out the form below to submit your token information</p>
              <FormPayTokenInfo affiliate_uuid={affiliate_uuid} />
            </>
          )}
          {type === "ads" && <FormPayAds affiliate_uuid={affiliate_uuid} />}
          {type === "trending" && <FormPayTrending affiliate_uuid={affiliate_uuid} />}
        </div>
      </div>

      <Footer />
    </div>
  );
}
