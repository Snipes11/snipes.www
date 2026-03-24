"use client";

import useDisplayAds from "../utils/useDisplayAds";
import { DisplayAdsInterface } from "../interface/DisplayAds.interface";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function Ads({ placement }: { placement: string }) {
  const { tickers } = useDisplayAds();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Map frontend placement to backend placement type
  const placementMap: { [key: string]: string } = {
    top: "top-banner",
    bottom: "bottom-banner",
  };

  const backendPlacement = placementMap[placement] || placement;
  const filteredAds = tickers.filter(
    (item) => item.placement_type === backendPlacement
  );

  // Auto-cycle every 5 seconds when there are multiple ads
  useEffect(() => {
    if (filteredAds.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredAds.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [filteredAds.length]);

  if (filteredAds.length === 0) return null;

  const ad: DisplayAdsInterface = filteredAds[currentIndex];

  return (
    <div className="w-full my-2">
      {/* "Ad" label — small and unobtrusive, same style as CoinGecko */}
      <div className="flex items-center justify-end px-1 mb-0.5">
        <span className="text-[10px] text-gray-500 uppercase tracking-widest">Ad</span>
      </div>

      <Link
        href={ad.target_url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block w-full"
        aria-label={`Advertisement: ${ad.title}`}
      >
        {ad.image_url ? (
          /* Full-width banner image — like CoinGecko */
          <img
            src={ad.image_url}
            alt={ad.title}
            className="w-full h-[90px] sm:h-[120px] object-cover rounded-lg"
          />
        ) : (
          /* Fallback text banner when no image is provided */
          <div
            className="w-full h-[90px] sm:h-[120px] rounded-lg flex items-center justify-between px-6 gap-4"
            style={{ backgroundColor: "#1C1C22", border: "1px solid #39393E" }}
          >
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-base sm:text-lg leading-tight truncate">
                {ad.title}
              </p>
              {ad.description && (
                <p className="text-gray-400 text-sm mt-1 truncate">{ad.description}</p>
              )}
            </div>
            <span className="flex-shrink-0 bg-tickerGreen text-black text-sm font-bold px-4 py-2 rounded-lg">
              Learn More
            </span>
          </div>
        )}
      </Link>

      {/* Dot indicators when there are multiple ads */}
      {filteredAds.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {filteredAds.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === currentIndex
                  ? "bg-tickerGreen"
                  : "bg-gray-600 hover:bg-gray-400"
              }`}
              aria-label={`Go to ad ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
