"use client";

import Header from "./components/Header";
import Footer from "./components/Footer";
import HotTickers from "./components/HotTickersBanner";
import Ads from "./components/Ads";
import TickerCard from "./components/ui/TickerCard";
import TokenListingTable from "./components/ui/TokenListingTable";
import HotTickerTable from "./components/HotTickerTable";
import TrendingTickers from "./components/TrendingTickers";

function App() {
  return (
    <div style={{ backgroundColor: '#0C0C0D' }} className="text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Hot Tickers */}
      <HotTickers />

      {/* Trending Tickers Section */}
      <TrendingTickers />

      {/* Ads Top */}
      <Ads placement="top" />

      {/* Main content */}
      <main className="flex flex-col items-center px-4 py-6">
        <HotTickerTable />

        {/* New Listings Section with Live Data - Only show tokens from last 7 days */}
        <div className="w-full max-w-7xl mt-8">
          <TokenListingTable title="🆕 New Listings" limit={20} maxAgeDays={7} />
        </div>

        {/* Tickers Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-8 w-full max-w-6xl">
          {[
            { title: "Recently Added", filter: "recent" },
            { title: "AI Tickers", filter: "ai" },
            { title: "Utility Tickers", filter: "utility" },
            { title: "Blockchain Tickers", filter: "blockchain" },
            { title: "Memes Tickers", filter: "memes" },
            { title: "GameFi Tickers", filter: "gamefi" },
          ].map((section) => (
            <TickerCard
              key={section.title}
              title={section.title}
              filter={section.filter}
            />
          ))}
        </div>
      </main>

      {/* Ads Bottom */}
      <Ads placement="bottom" />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
