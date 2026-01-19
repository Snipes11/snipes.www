"use client";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import HotTickers from "@/app/components/HotTickersBanner";
import Ads from "@/app/components/Ads";
import { useAppKitAccount } from "@reown/appkit/react";
import SignIn from "@/app/components/SignIn";
import DashboardUser from "@/app/components/DashobardUser";

function Dashboard() {
  const { isConnected } = useAppKitAccount();

  return (
    <div style={{ backgroundColor: '#0C0C0D' }} className="text-white min-h-screen md:flex-row">
      {/* Header */}
      <Header />

      {/* Hot Tickers */}
      <HotTickers />

      {/* Ads Top */}
      <Ads placement="top" />

      {/* Main content */}
      <div className="flex flex-col items-center px-4 py-6">
        {isConnected ? <DashboardUser /> : <SignIn />}
      </div>
      {/* Footer */}
      <Footer />
    </div>
  );
}

export default Dashboard;
