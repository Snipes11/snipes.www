import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized: Missing or invalid token" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");

    const body = await req.json();
    const { affiliateUuid, year, month } = body;

    if (!affiliateUuid || !year || !month) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    const response = await axios.get(
      getServerApiUrl(`affiliates/${affiliateUuid}/earnings?year=${year}&month=${month}`),
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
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
