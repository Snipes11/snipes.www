import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function POST(req: Request) {
  try {
    const tickerData = await req.json();

    // Validate required fields
    if (!tickerData.ticker || !tickerData.name || !tickerData.contract) {
      return NextResponse.json(
        { error: "Missing required fields: ticker, name, or contract address" },
        { status: 400 }
      );
    }

    // Validate payment details
    if (!tickerData.walletAddress || !tickerData.transactionSignature) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    if (tickerData.listingFee !== 1 || tickerData.currency !== "SOL") {
      return NextResponse.json(
        { error: "Invalid payment amount. Listing fee is 1 SOL" },
        { status: 400 }
      );
    }

    console.log("Creating token listing:", {
      ticker: tickerData.ticker,
      name: tickerData.name,
      category: tickerData.category,
      network: tickerData.network,
      transactionSignature: tickerData.transactionSignature
    });

    // Forward to your backend API
    const { data } = await axios.post(
      getServerApiUrl("tokens/create"),
      tickerData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 30000, // 30 second timeout
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Token listing created successfully",
        data,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error(
      "API Error:",
      error?.response?.data || error?.message || error
    );

    return NextResponse.json(
      {
        error: error?.response?.data?.message || error?.message || "Failed to create token listing",
        details: error?.response?.data || null
      },
      { status: error?.response?.status || 500 }
    );
  }
}
