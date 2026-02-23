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
    <div className="p-8 bg-gray-900 min-h-screen">

      {/* Affiliate commission banner */}
      <div className="mb-8 max-w-2xl mx-auto bg-[#1C1C22] border border-[#5EC222]/40 rounded-2xl p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#5EC222]/10 flex items-center justify-center flex-shrink-0">
          <span className="text-2xl">🤝</span>
        </div>
        <div>
          <p className="text-white font-bold text-lg">Affiliate Program — <span className="text-[#5EC222]">Earn 20% Commission</span></p>
          <p className="text-gray-400 text-sm mt-0.5">You earn <span className="text-[#5EC222] font-semibold">20% of every sale</span> made through your referral link. Commissions are paid out in SOL.</p>
        </div>
      </div>

      {/* Button to request affiliation */}
      {!affiliate_uuid || affiliate_uuid.length === 0 ? (
        <div className="mb-6 flex justify-center">
          <Button
            onClick={handleCreateAffiliate}
            disabled={affiliationRequested}
            className="text-sm font-bold px-6 py-2"
            style={{ backgroundColor: '#5EC222', color: 'white' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#46961B')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#5EC222')}
            placeholder=""
            onPointerEnterCapture={() => {}}
            onPointerLeaveCapture={() => {}}
            onResize={() => {}}
            onResizeCapture={() => {}}
          >
            {affiliationRequested
              ? "Request sent..."
              : "Generate Affiliate Link"}
          </Button>
        </div>
      ) : (
        <div className="mb-6 flex flex-col sm:flex-row items-center sm:justify-center text-center gap-2">
          <Typography 
            className="text-lg font-semibold" 
            placeholder="" 
            onPointerEnterCapture={() => {}} 
            onPointerLeaveCapture={() => {}}
            onResize={() => {}}
            onResizeCapture={() => {}}
          >
            Your affiliate link :
          </Typography>
          <Chip
            variant="outlined"
            value={`https://tickerbooster.com?aff=${affiliate_uuid}`}
            className="text-xs px-2 py-1"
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
              className="rounded-full text-xs px-2 py-1"
              style={{ backgroundColor: '#5EC222', color: 'white' }}
            />
          </div>
          {copyLink && (
            <GetAlert message={copyLink} type="success" setOpen={() => setCopyLink(null)} />
          )}
        </div>
      )}

      {/* Filter Dropdown */}
      <div className="mb-6 flex justify-center">
        <Select
          label="Select Month"
          value={selectedMonth}
          onChange={handleChangeMonth}
          placeholder=""
          onPointerEnterCapture={() => {}}
          onPointerLeaveCapture={() => {}}
          onResize={() => {}}
          onResizeCapture={() => {}}
        >
          {months.map((month) => (
            <Option key={month.number} value={month.name}>
              {month.name}
            </Option>
          ))}
        </Select>
      </div>

      {/* Displaying Affiliate Earnings */}
      <h1 className="text-3xl font-semibold text-center mb-6">
        Affiliate Earnings Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEarnings.length > 0 ? (
          filteredEarnings.map((item) => (
            <div key={item.id} className="bg-gray-800 shadow-lg rounded-lg p-4">
              <h2 className="text-xl font-bold">{item.affiliate}</h2>
              <p className="text-sm text-gray-500">{selectedMonth} 2025</p>

              <p className="text-lg mt-2">{item.total_amount} SOL</p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 col-span-3">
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
