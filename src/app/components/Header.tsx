/* eslint-disable @next/next/no-img-element */
"use client";

import { Button } from "@material-tailwind/react";
import Searchbar from "./Searchbar";
import TradingViewTicker from "./ui/WidgetTopBar";
import { useRouter } from "next/navigation";
import { SidebarWithBurgerMenu } from "./SidebarMenu";
import { useAppKitAccount } from "@reown/appkit/react";
import Link from "next/link";
import { FaHotjar } from "react-icons/fa";

export default function Header() {
  const router = useRouter();
  const { isConnected } = useAppKitAccount();
  return (
    <header>
      {/* Top Bar: Cryptocurrency Prices */}
      <TradingViewTicker />

      {/* Middle Section: Logo, Search, Buttons */}
      <div className="px-6 py-2">
        <div className="flex items-center justify-between">
          {/* Left Section: Logo */}
          <Link href="/" className="flex-shrink-0">
            <img
              src="/logo.svg"
              alt="Ticker Booster Logo"
              className="cursor-pointer h-8 sm:h-10"
            />
          </Link>

          {/* Search Bar */}
          <div className="hidden md:block flex-grow">
            <Searchbar />
          </div>

          {/* Buttons */}
          <div className="flex items-center space-x-4">
            <div className="flex justify-end w-full">
              {/* Mobile-optimized wallet button */}
              <div className="touch-manipulation">
                <appkit-button />
              </div>
            </div>

            <Button
              onClick={() => router.push("/pay/trending")}
              className="hidden lg:flex items-center bg-tickerGreen hover:bg-tickerGreenHover whitespace-nowrap"
            >
              <FaHotjar className="mr-2" /> BOOST TICKER
            </Button>
          </div>

          {isConnected && <SidebarWithBurgerMenu />}
        </div>
      </div>
    </header>
  );
}
