import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function GET(
  request: Request,
  context: { params: { chainId: string; walletAddress: string } }
) {
  try {
    const params = await context.params;
    const { chainId, walletAddress } = params;

    if (!chainId || !walletAddress) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    const response = await axios.get(
      getServerApiUrl(`affiliates/${chainId}/${walletAddress}`)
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
