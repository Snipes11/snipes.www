"use client";

import { useParams, useRouter } from "next/navigation";
import FormPayAds from "@/app/components/payment/FormPayAds";
import FormPayTrending from "@/app/components/payment/FormPayTrending";
import Footer from "@/app/components/Footer";
import Header from "@/app/components/Header";
import HotTickers from "@/app/components/HotTickersBanner";
import { Card, Typography } from "@material-tailwind/react";
import { useAffiliate } from "@/app/utils/useAffiliate";

export default function PayClient() {
  const params = useParams<{ type?: string }>();
  const affiliate_uuid = useAffiliate();
  const type = params.type;
  const router = useRouter();

  if (!type || (type !== "ads" && type !== "trending")) {
    router.push("/");
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen md:flex-row">
      <div className="flex-1 p-4 md:p-6">
        <Header />
        <HotTickers />

        <Card className="p-6 bg-gray border border-gray-700 rounded-lg mt-4">
          <Typography
            variant="h4"
            className="text-white mb-2 text-center md:text-left font-bold"
          >
            {type === "ads" ? "Promote Your Advertisement" : "Boost Ticker to Trending"}
          </Typography>
          <Typography
            variant="small"
            className="text-gray-400 mb-6 text-center md:text-left"
          >
            {type === "ads" 
              ? "Display your advertisement to thousands of users" 
              : "Feature your token in the trending section and increase visibility"}
          </Typography>
          {type === "ads" && <FormPayAds affiliate_uuid={affiliate_uuid} />}
          {type === "trending" && (
            <FormPayTrending affiliate_uuid={affiliate_uuid} />
          )}
        </Card>
        <Footer />
      </div>
    </div>
  );
}
