/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState, useEffect } from "react";
import { IconButton, Typography, Drawer, Card } from "@material-tailwind/react";
import {
  MdClose,
  MdDashboard,
  MdEdit,
  MdLogout,
  MdRemoveRedEye,
} from "react-icons/md";
import { FaWallet } from "react-icons/fa";
import { RiAdvertisementFill } from "react-icons/ri";
import { FaHotjar, FaInfoCircle } from "react-icons/fa";
import { MdPerson } from "react-icons/md";
import { RxHamburgerMenu } from "react-icons/rx";
import SidebarButton from "./ui/ButtonSidebar";
import Link from "next/link";
import { useDisconnect } from "@reown/appkit/react";

interface SidebarProps {
  isConnected?: boolean;
  onOpenSecurityModal?: () => void;
}

export function SidebarWithBurgerMenu({ isConnected, onOpenSecurityModal }: SidebarProps) {
  const { disconnect } = useDisconnect();
  const [open, setOpen] = useState(0);
  const [openAlert, setOpenAlert] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  function SidebarSection({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) {
    return (
      <div className="mt-6">
        <div className="flex items-center mb-3">
          <Typography className="text-xs text-gray-400 uppercase font-semibold">
            {title}
          </Typography>
          <div className="flex-1 border-t border-gray-700 ml-2" />
        </div>
        <div className="space-y-3">{children}</div>
      </div>
    );
  }

  return (
    <>
      <IconButton 
        variant="text" 
        size="lg" 
        onClick={openDrawer}
      >
        <RxHamburgerMenu size={24} className="text-primary" style={{ color: 'var(--text-primary)' }} />
      </IconButton>
      <Drawer
        className="bg-primary"
        open={isDrawerOpen}
        onClose={closeDrawer}
      >
        <Card
          color="transparent"
          shadow={false}
          className="h-[calc(100vh-2rem)] w-full p-4 flex flex-col"
        >
          <div className="mb-2 flex items-center gap-4 p-4 flex-shrink-0">
            <Link href="/" className="flex-shrink-0">
              <img
                src="/logo.svg"
                alt="Ticker Booster Logo"
                className="cursor-pointer h-10"
              />
            </Link>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-hide pb-4" style={{ scrollBehavior: 'smooth' }}>
          <SidebarSection title="Menu">
            <SidebarButton
              icon={<FaWallet />}
              text="Portfolio"
              link="portfolio"
            />
            <SidebarButton
              icon={<MdRemoveRedEye />}
              text="My Watchlist"
              link="watchlist"
            />
          </SidebarSection>
          
          <SidebarSection title="Project Boosters">
            <SidebarButton
              icon={<FaHotjar />}
              text="Boost Tickers"
              link="pay/trending"
            />
            <SidebarButton
              icon={<RiAdvertisementFill />}
              text="Advertise"
              link="pay/ads"
            />
            <SidebarButton
              icon={<FaInfoCircle />}
              text="Enhanced Token Info"
              link="pay/token-info"
            />
          </SidebarSection>

          {isConnected && (
            <>
              <SidebarSection title="Account">
                <SidebarButton
                  icon={<MdDashboard />}
                  text="Dashboard"
                  link="dashboard"
                />

                {/* Settings */}
                <button
                  onClick={() => {
                    closeDrawer();
                    onOpenSecurityModal?.();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-200 hover:bg-gray-800 transition-colors rounded-lg"
                >
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Settings</span>
                </button>

                {/* Disconnect Wallet */}
                <button
                  onClick={async () => {
                    closeDrawer();
                    await disconnect();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-gray-800 transition-colors rounded-lg"
                >
                  <MdLogout className="w-5 h-5" />
                  <span>Disconnect Wallet</span>
                </button>
              </SidebarSection>
            </>
          )}
          {/* <SidebarSection title="My Profile">
            <SidebarButton icon={<MdEdit />} text="Edit Profile" />
          </SidebarSection>
          <SidebarSection title="Project Boosters">
            <SidebarButton
              icon={<RiAdvertisementFill />}
              text="Ticker Manager"
            />
            <SidebarButton icon={<FaHotjar />} text="Trending Tickers" />
          </SidebarSection>
          <SidebarSection title="Ad Manager">
            <SidebarButton icon={<RiAdvertisementFill />} text="Ad Manager" />
          </SidebarSection> */}
          </div>
        </Card>
      </Drawer>
    </>
  );
}
