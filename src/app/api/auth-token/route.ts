import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { wallet_address } = body;

    console.log("📝 Auth token request for wallet:", wallet_address);

    if (!wallet_address) {
      console.error("❌ Missing wallet_address in request");
      return NextResponse.json(
        { error: "wallet_address is required" },
        { status: 400 }
      );
    }

    const backendUrl = getServerApiUrl("auth/token");
    console.log("📤 Calling backend auth endpoint:", backendUrl);

    const response = await axios.post(
      backendUrl,
      { wallet_address },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );
    
    console.log("✅ Backend auth response:", {
      status: response.status,
      hasToken: !!response.data.token
    });
    
    // Clean the token - remove "Bearer " prefix if backend includes it
    let token = response.data.token;
    if (token && token.startsWith('Bearer ')) {
      token = token.substring(7); // Remove "Bearer " prefix
      console.log("🔧 Removed 'Bearer' prefix from token");
    }
    
    return NextResponse.json({ token }, { status: 200 });
  } catch (error: any) {
    console.error("❌ Auth token error:", {
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
      data: error?.response?.data
    });

    return NextResponse.json(
      { 
        error: error?.response?.data?.message || error?.message || "Authentication failed",
        details: error?.response?.data
      },
      { status: error?.response?.status || 500 }
    );
  }
}
