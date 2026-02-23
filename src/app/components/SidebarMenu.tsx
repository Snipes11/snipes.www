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
  MdAddCircle,
} from "react-icons/md";
import { FaWallet } from "react-icons/fa";
import { RiAdvertisementFill } from "react-icons/ri";
import { FaHotjar, FaInfoCircle } from "react-icons/fa";
import { MdPerson } from "react-icons/md";
import { RxHamburgerMenu } from "react-icons/rx";
import SidebarButton from "./ui/ButtonSidebar";
import Link from "next/link";

export function SidebarWithBurgerMenu() {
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
        <RxHamburgerMenu color="white" size={24} />
      </IconButton>
      <Drawer
        className="bg-gray-900"
        open={isDrawerOpen}
        onClose={closeDrawer}
      >
        <Card
          color="transparent"
          shadow={false}
          className="h-[calc(100vh-2rem)] w-full p-4"
        >
          <div className="mb-2 flex items-center gap-4 p-4">
            <Link href="/" className="flex-shrink-0">
              <img
                src="/logo.svg"
                alt="Ticker Booster Logo"
                className="cursor-pointer h-10"
              />
            </Link>
          </div>
          <SidebarSection title="Menu">
            <SidebarButton
              icon={<MdDashboard />}
              text="Dashboard"
              link="dashboard"
            />
            <SidebarButton
              icon={<FaWallet />}
              text="Portfolio"
              link="portfolio"
            />
            {/* <SidebarButton icon={<MdPerson />} text="My Profile" /> */}
            <SidebarButton
              icon={<MdRemoveRedEye />}
              text="My Watchlist"
              link="watchlist"
            />
            <SidebarButton
              icon={<MdAddCircle />}
              text="List Token"
              link="ticker/new"
            />
            <SidebarSection title="Project Boosters">
              <SidebarButton
                icon={<FaHotjar />}
                text="Boost Ad"
                link="pay/ads"
              />
              <SidebarButton
                icon={<FaHotjar />}
                text="Boost Ticker"
                link="pay/trending"
              />
              <SidebarButton
                icon={<FaInfoCircle />}
                text="Enhanced Token Info"
                link="pay/token-info"
              />
              <SidebarButton icon={<MdLogout />} text="Logout" color="red" />
            </SidebarSection>
          </SidebarSection>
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
        </Card>
      </Drawer>
    </>
  );
}
