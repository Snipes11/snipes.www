/* eslint-disable @next/next/no-img-element */
"use client";
import { Button, Card, Typography } from "@material-tailwind/react";
import { FaCheckCircle, FaInfoCircle, FaImage, FaGlobe, FaLock, FaRocket } from "react-icons/fa";

interface TokenInfoLandingProps {
  onStartOrder: () => void;
}

const FIXED_PRICE_SOL = 0.5;

export default function TokenInfoLanding({ onStartOrder }: TokenInfoLandingProps) {
  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <Typography variant="h2" className="text-white font-bold mb-4">
          Enhanced Token Info
        </Typography>
        <Typography className="text-gray-300 text-lg mb-6">
          Quickly update your token page with accurate and up-to-date info and socials
        </Typography>
        
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="text-green-400 text-4xl font-bold">
            {FIXED_PRICE_SOL} SOL
          </div>
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
            WALLET PAYMENT ONLY
          </div>
        </div>

        <Typography className="text-gray-400 text-sm mb-6">
          Pay with wallet signing • {FIXED_PRICE_SOL} SOL only
        </Typography>

        <Button
          onClick={onStartOrder}
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold px-12 py-4 text-lg"
        >
          Order Now - {FIXED_PRICE_SOL} SOL
        </Button>
      </div>

      {/* What's Included */}
      <Card className="bg-gray-800 border border-gray-700 p-6 mb-6">
        <Typography variant="h5" className="text-white mb-4 font-bold">
          What's Included
        </Typography>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <FaCheckCircle className="text-green-400 text-xl mt-1 flex-shrink-0" />
            <div>
              <p className="text-white font-semibold mb-1">Custom Logo & Header</p>
              <p className="text-gray-400 text-sm">Display your brand with professional images</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FaCheckCircle className="text-green-400 text-xl mt-1 flex-shrink-0" />
            <div>
              <p className="text-white font-semibold mb-1">All Social Links</p>
              <p className="text-gray-400 text-sm">Website, Twitter, Telegram, Discord & more</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FaCheckCircle className="text-green-400 text-xl mt-1 flex-shrink-0" />
            <div>
              <p className="text-white font-semibold mb-1">Project Description</p>
              <p className="text-gray-400 text-sm">Tell your story with detailed description</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FaCheckCircle className="text-green-400 text-xl mt-1 flex-shrink-0" />
            <div>
              <p className="text-white font-semibold mb-1">Accurate Market Cap</p>
              <p className="text-gray-400 text-sm">Set locked supply for correct calculations</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Benefits */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-gray-800 border border-gray-700 p-6">
          <div className="text-purple-400 text-3xl mb-3">
            <FaRocket />
          </div>
          <Typography variant="h6" className="text-white mb-2">
            Stand Out from the Crowd
          </Typography>
          <Typography className="text-gray-400 text-sm">
            Your project's logo and socials displayed front and center, so traders can easily spot and interact with it!
          </Typography>
        </Card>

        <Card className="bg-gray-800 border border-gray-700 p-6">
          <div className="text-tickerGreen text-3xl mb-3">
            <FaCheckCircle />
          </div>
          <Typography variant="h6" className="text-white mb-2">
            Build Credibility
          </Typography>
          <Typography className="text-gray-400 text-sm">
            Show your project's commitment to transparency and trust. Inform potential token holders of your vision, team, and roadmap.
          </Typography>
        </Card>

        <Card className="bg-gray-800 border border-gray-700 p-6">
          <div className="text-green-400 text-3xl mb-3">
            <FaGlobe />
          </div>
          <Typography variant="h6" className="text-white mb-2">
            Community Engagement
          </Typography>
          <Typography className="text-gray-400 text-sm">
            Crypto projects live and die by their communities. Boost social engagement and bring token holders together!
          </Typography>
        </Card>
      </div>

      {/* How It Works */}
      <Card className="bg-gray-800 border border-gray-700 p-6 mb-6">
        <Typography variant="h5" className="text-white mb-6 font-bold">
          How does it work?
        </Typography>
        
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              1
            </div>
            <div>
              <Typography className="text-white font-semibold mb-1">
                Set token info
              </Typography>
              <Typography className="text-gray-400 text-sm">
                Fill out the form in under a minute with your token details, images, and social links
              </Typography>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              2
            </div>
            <div>
              <Typography className="text-white font-semibold mb-1">
                Pay with wallet
              </Typography>
              <Typography className="text-gray-400 text-sm">
                Connect your wallet and sign the transaction to pay {FIXED_PRICE_SOL} SOL
              </Typography>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              3
            </div>
            <div>
              <Typography className="text-white font-semibold mb-1">
                Wait for processing
              </Typography>
              <Typography className="text-gray-400 text-sm">
                Most orders are processed within just a few minutes, but please allow up to 12 hours
              </Typography>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              ✓
            </div>
            <div>
              <Typography className="text-white font-semibold mb-1">
                Done!
              </Typography>
              <Typography className="text-gray-400 text-sm">
                Your token info is live on the platform website and apps!
              </Typography>
            </div>
          </div>
        </div>
      </Card>

      {/* CTA */}
      <div className="text-center">
        <Button
          onClick={onStartOrder}
          size="lg"
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold px-12 py-4 text-lg"
        >
          Order Now - {FIXED_PRICE_SOL} SOL
        </Button>
        <Typography className="text-gray-400 text-sm mt-4">
          Processing time: Average &lt; 15 minutes after payment
        </Typography>
      </div>
    </div>
  );
}
