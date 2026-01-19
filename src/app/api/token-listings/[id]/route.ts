import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const backendUrl = getServerApiUrl(`tokens/${id}`);
    
    console.log(`📤 Fetching token listing ${id} from: ${backendUrl}`);
    
    const { data } = await axios.get(backendUrl, {
      timeout: 10000,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error("❌ Token Listing Detail API Error:", {
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
    });

    return NextResponse.json(
      { 
        error: error?.response?.data?.message || error?.message || "Failed to fetch token listing",
      },
      { status: error?.response?.status || 500 }
    );
  }
}
