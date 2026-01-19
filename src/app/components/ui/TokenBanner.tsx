/* eslint-disable @next/next/no-img-element */
"use client";
import {
  Typography,
  Card,
  Chip,
  Button,
  Avatar,
  Dialog,
  DialogFooter,
  DialogBody,
  MenuItem,
  DialogHeader,
  IconButton,
} from "@material-tailwind/react";
import React, { useState } from "react";
import { FaGlobe } from "react-icons/fa";
import { FaSquareXTwitter, FaTelegram } from "react-icons/fa6";
import SingleTickerWidget from "./SingleTickerWidget";
import { GetAlert } from "./GetAlert";
import { IoCopy } from "react-icons/io5";
import Link from "next/link";
import OkxDexWidget from "@/app/components/swap/OkxDexWidget";
import { useAppKitAccount, useAppKit } from "@reown/appkit/react";

export default function TokenBanner({
  id,
  info,
  base_token,
  quote_token,
  chainId,
  pairAddress,
}: {
  id: string;
  info: any;
  base_token: any;
  quote_token: any;
  chainId: string;
  pairAddress: string;
}) {
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { isConnected } = useAppKitAccount();
  const handleOpen = () => setOpenModal((cur) => !cur);
  const { open } = useAppKit();
  const networkIcon =
    chainId === "ethereum"
      ? "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg"
      : chainId === "bsc"
      ? "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040"
      : "https://cdn.worldvectorlogo.com/logos/solana.svg";

  const formatAddress = (address: string) => {
    if (!address || address.length < 6) return address;

    return `${address.slice(0, 5)}...${address.slice(-3)}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pairAddress);
      setCopyMessage("Address copied to clipboard!");

      setTimeout(() => setCopyMessage(null), 3000);
    } catch (error) {
      setCopyMessage("Failed to copy address.");
    }
  };

  return (
    <>
      {/* Modal with widget */}
      <Dialog
        className="bg-black overflow-auto"
        size="xs"
        open={openModal}
        handler={handleOpen}
      >
        <DialogHeader className="justify-between items-center">
          <div>
            <Typography variant="h5" color="white">
              🔥Ready to swap ?
            </Typography>
            <Typography color="gray" variant="paragraph">
              Make sure to connect your wallet before swapping.
            </Typography>
          </div>
          <IconButton
            color="blue-gray"
            size="sm"
            variant="text"
            onClick={handleOpen}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </IconButton>
        </DialogHeader>
        <DialogBody className="overflow-y-scroll !px-5">
          <OkxDexWidget chainId={chainId} tokenAddress={base_token?.address} />
        </DialogBody>
        {/* <DialogFooter className="justify-between gap-2">
          <Typography variant="small" color="gray" className="font-normal">
            Text here if needed
          </Typography>
          <Button variant="outlined" size="sm">
            Button
          </Button>
        </DialogFooter> */}
      </Dialog>

      <Card className="bg-gray-900 mt-4 p-4 flex flex-col md:flex-row justify-between items-center rounded-lg">
        <div className="flex items-center space-x-4 relative">
          <div className="relative w-14 h-14">
            <Avatar
              src={
                info?.imageUrl ||
                `https://ui-avatars.com/api/?name=${base_token?.symbol || 'Token'}&background=random`
              }
              alt="Token Logo"
              size="lg"
              className="rounded-full w-full h-full"
            />
            <div className="absolute top-0 right-0 bg-white rounded-full outline outline-2 outline-gray-900">
              <img
                src={networkIcon}
                alt="Ethereum"
                className="w-4 h-4 rounded-full"
              />
            </div>
            <Chip
              value={base_token?.symbol}
              className="bg-tickerGreen rounded-full text-xs px-2 py-1 mt-1 text-center text-black"
            />
          </div>

          <div>
            <Typography variant="h5" color="white">
              {base_token?.name}
            </Typography>
            <div className="flex space-x-2 mt-1">
              <Chip
                onClick={handleCopy}
                value={
                  <div className="flex items-center">
                    <span>{formatAddress(pairAddress)}</span>
                    <IoCopy className="ml-2 cursor-pointer" />
                  </div>
                }
                className="bg-tickerGreen rounded-full text-xs px-2 py-1 cursor-pointer"
              />
              {copyMessage && (
                <GetAlert message={copyMessage} type="success" open={true} />
              )}
              <Chip
                value={`ID #${id}`}
                className="bg-gray-800 rounded-full text-xs px-2 py-1"
              />
            </div>
            {/* Ajouter les icônes en dessous des Chips */}
            <div className="flex space-x-3 mt-3">
              {info?.websites.length > 0 && (
                <Link href={`${info?.websites[0].url}`} target="_blank">
                  <FaGlobe className="text-white text-lg cursor-pointer" />
                </Link>
              )}

              {info?.socials.map((social: any) => (
                <Link key={social.type} href={`${social.url}`} target="_blank">
                  {social.type === "telegram" ? (
                    <FaTelegram className="text-white text-lg cursor-pointer" />
                  ) : (
                    <FaSquareXTwitter className="text-white text-lg cursor-pointer" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Regrouper le widget et le bouton dans un flex en colonne */}
        <div className="flex flex-col mt-4 w-full md:w-auto">
          {/* <div className="flex items-center space-x-4 bg-gray-800 p-3 rounded-lg shadow-md">
            <SingleTickerWidget
              symbol={`${chainId.toUpperCase()}:${base_token?.symbol}${
                quote_token?.symbol
              }`}
            />
          </div> */}
          {/* Le bouton "Buy Now" collé à droite sous le widget */}
          <div className="mt-4 w-full flex justify-end">
            <Button
              onClick={() => {
                if (isConnected) {
                  handleOpen();
                } else {
                  open();
                }
              }}
              className="bg-tickerGreen hover:bg-tickerGreenHover px-4 py-2 text-sm rounded-lg"
            >
              Buy Now
            </Button>
          </div>
        </div>
      </Card>
    </>
  );
}
