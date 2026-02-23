"use client";

import { Button, Typography } from "@material-tailwind/react";
import { FaHandshake } from "react-icons/fa";
import { GrTools } from "react-icons/gr";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";
import { FaTelegramPlane } from "react-icons/fa";
import { SiCoinmarketcap } from "react-icons/si";
import Link from "next/link";

export default function Footer() {
  const socialLinks = [
    { icon: FaDiscord, link: "https://discord.com/invite/supremekong" },
    { icon: FaTelegramPlane, link: "https://t.me/+76IWyVuwr-ZjNjkx" },
    { icon: FaXTwitter, link: "https://twitter.com/jnglcoin" },
    {
      icon: SiCoinmarketcap,
      link: "https://coinmarketcap.com/currencies/jungle-labz/",
    },
  ];

  const menuLinks = [
    { name: "Boost Ticker", link: "/pay/trending" },
    { name: "Watchlist", link: "/watchlist" },
    { name: "Boost Visibility", link: "/pay/ads" },
  ];

  return (
    <footer style={{ backgroundColor: '#1C1C23' }} className="text-white py-8 px-6 mt-4">
      {/* Top Section */}
      <div className="flex flex-col lg:flex-row items-center justify-between">
        {/* Left Section: Logo and Icons */}
        <div className="flex flex-col items-center lg:items-start space-y-4">
          {/* Logo */}
          <Typography className="text-2xl font-bold flex items-center" style={{ color: '#5EC222' }}>
            TICKER <span className="text-white">BOOSTER</span>
          </Typography>
          {/* Icons */}
          <div className="flex space-x-4 mt-6 lg:mt-0">
            {socialLinks.map(({ icon: Icon, link }, index) => (
              <Link
                key={index}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center hover:bg-gray-600 cursor-pointer"
              >
                <Icon className="text-white text-lg" />
              </Link>
            ))}
          </div>
          {/* Menu Links */}
          <div className="flex flex-row items-center space-x-4 mt-4">
            {menuLinks.map(({ name, link }, index) => (
              <Link
                key={index}
                href={link}
                className="text-sm cursor-pointer transition-colors"
                style={{ color: '#5EC222' }}
                onMouseEnter={(e) => (e.target as HTMLElement).style.color = '#46961B'}
                onMouseLeave={(e) => (e.target as HTMLElement).style.color = '#5EC222'}
              >
                {name}
              </Link>
            ))}
          </div>
        </div>

        {/* Right Section: Buttons */}
        <div className="flex flex-col space-y-4 mt-6 lg:mt-0">
          <Button className="border border-white flex flex-col items-center space-y-1 text-sm text-white py-2 px-4" style={{ backgroundColor: '#1D1C23' }}>
            <div className="flex items-center space-x-2">
              <GrTools className="text-2xl translate-y-1" />
              <span className="text-xs" style={{ color: '#5EC222' }}>
                Developers, Founders, Creators
              </span>
            </div>
            <span className="text-center text-xs">Let us build together</span>
          </Button>

          <Button className="border border-white flex flex-col items-center space-y-1 text-sm text-white py-2 px-4" style={{ backgroundColor: '#1D1C23' }}>
            <div className="flex items-center space-x-2">
              <FaHandshake className="text-2xl translate-y-1" />
              <span className="text-xs" style={{ color: '#5EC222' }}>
                Supporters, Founders, Creators
              </span>
            </div>
            <span className="text-center text-xs">Join the Community</span>
          </Button>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex items-center justify-end space-x-4 border-t border-gray-700 mt-8 pt-4">
        <Link href="/privacy" className="text-xs text-gray-500">
          Privacy Policy
        </Link>
        <Link href="/terms" className="text-xs text-gray-500">
          Terms of Service
        </Link>
      </div>
    </footer>
  );
}
