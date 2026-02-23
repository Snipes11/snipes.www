import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function GET(
  request: Request,
  context: { params: Promise<{ chainId: string; pairAddress: string }> }
) {
  try {
    const { chainId, pairAddress } = await context.params;

    if (!chainId || !pairAddress) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    const response = await axios.get(
      getServerApiUrl(`tickers/pairs/${chainId}/${pairAddress}`)
    );

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error:", error?.message || error);

    return NextResponse.json(
      { error: error?.message || "Error" },
      { status: 500 }
    );
  }
}
