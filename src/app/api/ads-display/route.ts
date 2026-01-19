import axios from "axios";
import { NextResponse } from "next/server";
import { makeAuthenticatedRequest } from "@/app/utils/authHelper";

export async function GET() {
  try {
    console.log("📤 Fetching ads-display with authentication");
    const response = await makeAuthenticatedRequest("GET", "ads-display");

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("API Error :", error?.message || error);

    return NextResponse.json(
      { error: error?.message || "Error" },
      { status: 500 }
    );
  }
}
