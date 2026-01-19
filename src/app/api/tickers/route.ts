import axios from "axios";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await axios.get(
      "https://ticker-booster-api.vercel.app/tickers"
    );

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Error :", error?.message || error);

    return NextResponse.json(
      { error: error?.message || "Error" },
      { status: 500 }
    );
  }
}
