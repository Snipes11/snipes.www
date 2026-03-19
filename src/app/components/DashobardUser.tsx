"use client";
import React, { useEffect, useState } from "react";
import {
  Button,
  Select,
  Option,
  Chip,
  Typography,
} from "@material-tailwind/react";
import { format } from "date-fns";
import { IoCopy } from "react-icons/io5";
import { GetAlert } from "./ui/GetAlert";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAffiliateUuid, useEarnings } from "@/app/utils/useAffiliateUuid";
import useAffiliateCreate from "@/app/utils/useAffiliateCreate";
import { GetAlertInterface } from "@/app/interface/GetAlert.interface";

export default function DashboardUser() {
  const [mounted, setMounted] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "success">("success");
  const [affiliationRequested, setAffiliationRequested] = useState(false);
  const [filter, setFilter] = useState<number | "all">("all");
  const [copyLink, setCopyLink] = useState<string | null>(null);
  const { address } = useAppKitAccount();
  const { createAffiliate } = useAffiliateCreate();
  const months = [
    { name: "January", number: 1 },
    { name: "February", number: 2 },
    { name: "March", number: 3 },
    { name: "April", number: 4 },
    { name: "May", number: 5 },
    { name: "June", number: 6 },
    { name: "July", number: 7 },
    { name: "August", number: 8 },
    { name: "September", number: 9 },
    { name: "October", number: 10 },
    { name: "November", number: 11 },
    { name: "December", number: 12 },
  ];

  const currentDate = new Date();
  const currentMonthIndex = currentDate.getMonth();
  const currentMonthNumber = months[currentMonthIndex].number;

  const [selectedMonth, setSelectedMonth] = useState(
    months[currentMonthIndex].name
  );
  const [currentMonthNumberState, setCurrentMonthNumber] =
    useState(currentMonthNumber);

  const { affiliate_uuid } = useAffiliateUuid("solana", address);
  const { earnings } = useEarnings(
    affiliate_uuid,
    2025,
    currentMonthNumberState
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (affiliate_uuid?.length > 0) {
      setAffiliationRequested(true);
    }
  }, [affiliate_uuid]);

  const handleChangeMonth = (value: string | undefined) => {
    if (!value) return;
    const monthObject = months.find((month) => month.name === value);
    if (monthObject) {
      setSelectedMonth(value);
      setCurrentMonthNumber(monthObject.number);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyLink("Link copied to clipboard!");

      setTimeout(() => setCopyLink(null), 3000);
    } catch (error) {
      setCopyLink("Failed to copy.");
    }
  };

  const filterData = (data: any[], period: number | "all") => {
    if (period === "all") return data;

    return data.filter((item) => {
      const itemDate = new Date(item.date);
      return (
        itemDate.getMonth() + 1 === period &&
        itemDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const handleCreateAffiliate = async () => {
    try {
      const response = await createAffiliate({
        chain_id: "solana",
        wallet_address: address,
      });

      if (response.data.status === "success") {
        setAlertMessage("Affiliation link created successfully.");
        setAlertType("success");
        setShowAlert(true);
      }
    } catch (error) {
      setAlertMessage("You have already requested an affiliation link.");
      setAlertType("error");
      setShowAlert(true);
    }
  };

  if (!mounted) {
    return (
      <div className="p-8 bg-gray-900 min-h-screen">
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  const filteredEarnings = filterData(earnings ?? [], filter);

  return (
    <div className="p-3 sm:p-6 lg:p-8 bg-gray-900 min-h-screen w-full">

      {/* Affiliate commission banner */}
      <div className="mb-6 sm:mb-8 max-w-2xl mx-auto bg-[#1C1C22] border border-[#5EC222]/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#5EC222]/10 flex items-center justify-center flex-shrink-0">
          <span className="text-xl sm:text-2xl">🤝</span>
        </div>
        <div className="flex-1">
          <p className="text-white font-bold text-base sm:text-lg">
            Affiliate Program — <span className="text-[#5EC222]">Earn 20% Commission</span>
          </p>
          <p className="text-gray-400 text-xs sm:text-sm mt-1">
            You earn <span className="text-[#5EC222] font-semibold">20% of every sale</span> made through your referral link. Commissions are paid out in SOL.
          </p>
        </div>
      </div>

      {/* Button to request affiliation */}
      {!affiliate_uuid || affiliate_uuid.length === 0 ? (
        <div className="mb-6 flex justify-center px-3">
          <Button
            onClick={handleCreateAffiliate}
            disabled={affiliationRequested}
            className="text-sm font-bold px-6 py-2 w-full sm:w-auto"
            style={{ backgroundColor: '#5EC222', color: 'white' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#46961B')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#5EC222')}
          >
            {affiliationRequested
              ? "Request sent..."
              : "Generate Affiliate Link"}
          </Button>
        </div>
      ) : (
        <div className="mb-6 flex flex-col items-center text-center gap-3 px-3">
          <Typography 
            className="text-base sm:text-lg font-semibold"
          >
            Your affiliate link:
          </Typography>
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
            <Chip
              variant="outlined"
              value={`https://tickerbooster.com?aff=${affiliate_uuid}`}
              className="text-xs px-2 py-1 truncate max-w-full sm:max-w-xs"
              style={{ borderColor: '#5EC222', color: '#5EC222' }}
            />
            <div
              onClick={() => handleCopy(`https://tickerbooster.com?aff=${affiliate_uuid}`)}
              className="cursor-pointer"
            >
              <Chip
                value={
                  <div className="flex items-center">
                    <span>Copy</span>
                    <IoCopy className="ml-2" />
                  </div>
                }
                className="rounded-full text-xs px-3 py-1"
                style={{ backgroundColor: '#5EC222', color: 'white' }}
              />
            </div>
          </div>
          {copyLink && (
            <GetAlert message={copyLink} type="success" setOpen={() => setCopyLink(null)} />
          )}
        </div>
      )}

      {/* Filter Dropdown */}
      <div className="mb-6 flex justify-center px-3">
        <div className="w-full sm:w-64">
          <Select
            label="Select Month"
            value={selectedMonth}
            onChange={handleChangeMonth}
            className="w-full"
          >
            {months.map((month) => (
              <Option key={month.number} value={month.name}>
                {month.name}
              </Option>
            ))}
          </Select>
        </div>
      </div>

      {/* Displaying Affiliate Earnings */}
      <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-6 px-3">
        Affiliate Earnings Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 px-3">
        {filteredEarnings.length > 0 ? (
          filteredEarnings.map((item) => (
            <div key={item.id} className="bg-gray-800 shadow-lg rounded-lg p-4">
              <h2 className="text-lg sm:text-xl font-bold">{item.affiliate}</h2>
              <p className="text-sm text-gray-500">{selectedMonth} 2025</p>

              <p className="text-base sm:text-lg mt-2">{item.total_amount} SOL</p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 col-span-1 sm:col-span-2 lg:col-span-3 py-8">
            No earnings found for this period. ({selectedMonth} 2025)
          </p>
        )}
      </div>

      {showAlert && (
        <GetAlert
          message={alertMessage}
          type={alertType}
          setOpen={setShowAlert}
        />
      )}
    </div>
  );
}
