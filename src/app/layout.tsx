import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppKit } from "./context/appkit";
import NetworkBadge from "./components/NetworkBadge";
import ConfigValidator from "./components/ConfigValidator";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ticker Booster",
  description: "Ticker Booster is a platform for boosting tickers",
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased touch-manipulation`}
        style={{ touchAction: 'manipulation' }}
      >
        <AppKit>
          <ConfigValidator />
          {children}
          <NetworkBadge />
        </AppKit>
      </body>
    </html>
  );
}
