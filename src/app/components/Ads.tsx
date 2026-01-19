"use client";

import { Typography } from "@material-tailwind/react";
import useDisplayAds from "../utils/useDisplayAds";
import { DisplayAdsInterface } from "../interface/DisplayAds.interface";
import Link from "next/link";

export default function Ads({ placement }: { placement: string }) {
  const { tickers } = useDisplayAds();
  const fakeImg =
    "https://images.unsplash.com/photo-1620321023374-d1a68fbc720d?q=80&w=1497&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

  // Map frontend placement to backend placement type
  const placementMap: { [key: string]: string } = {
    'top': 'top-banner',
    'bottom': 'bottom-banner'
  };
  
  const backendPlacement = placementMap[placement] || placement;
  
  // Filter ads for the specific placement
  const filteredAds = tickers.filter((item) => item.placement_type === backendPlacement);

  // Don't render anything if there are no ads for this placement
  if (filteredAds.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800 mt-6 p-4 rounded-md">
      <div className="flex items-center space-x-4 overflow-x-auto scrollbar-hide">
        {filteredAds.map((item: DisplayAdsInterface, index: number) => (
          <Link href={item.target_url} key={index} target="_blank">
            <div
              className="flex-none w-64 h-40 text-white rounded-md p-4"
              style={{
                backgroundImage: `url(${fakeImg})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              aria-label={`Advertisement: ${item.title}`}
            >
              <div className="mb-2">
                <Typography variant="h6" className="font-bold">
                  {item.title}
                </Typography>
                <Typography className="text-sm">
                  {item.description}
                </Typography>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
