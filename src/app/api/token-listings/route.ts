import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";
import { CATEGORIES } from "@/app/config/categories";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract query parameters
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const size = parseInt(searchParams.get("size") || "20");
    const search = searchParams.get("search");
    const limit = searchParams.get("limit");

    // Validate category if provided
    if (category && !CATEGORIES.find(cat => cat.id.toLowerCase() === category.toLowerCase())) {
      return NextResponse.json(
        { 
          error: `Invalid category: ${category}. Valid categories: ${CATEGORIES.map(c => c.id).join(", ")}`,
          data: [],
          pagination: { page: 1, size: 0, total: 0, hasNext: false }
        },
        { status: 400 }
      );
    }

    // Build query params for backend
    const params = new URLSearchParams();
    
    // Handle pagination - use page/size if provided, otherwise fall back to limit
    if (limit) {
      params.append("limit", limit);
    } else {
      params.append("page", page.toString());
      params.append("size", size.toString());
    }
    
    if (category) params.append("category", category);
    if (search) params.append("search", search);

    // Special handling for computed categories
    const specialCategories = ["trending", "top", "new"];
    const isSpecialCategory = category && specialCategories.includes(category.toLowerCase());
    
    let backendUrl: string;
    if (isSpecialCategory) {
      // Route special categories to their specific endpoints
      backendUrl = `${getServerApiUrl(category.toLowerCase())}?${params.toString()}`;
    } else {
      backendUrl = `${getServerApiUrl("token-listings")}?${params.toString()}`;
    }
    
    console.log(`📤 Fetching token listings from: ${backendUrl}`);
    console.log(`🔍 Query params:`, { category, page, size, search, limit });
    
    const { data } = await axios.get(backendUrl, {
      timeout: 15000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(`✅ Received token listings:`, { 
      count: data?.data?.length || data?.length || 0,
      category: category || "all"
    });

    // Ensure consistent response format
    const response = {
      data: data?.data || data || [],
      pagination: data?.pagination || {
        page: page,
        size: size,
        total: data?.total || (data?.data?.length || data?.length || 0),
        hasNext: data?.hasNext || false
      },
      ...(data?.meta && { meta: data.meta })
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: any) {
    console.error("❌ Token Listings API Error:", {
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
      url: error?.config?.url,
      params: new URLSearchParams(new URL(request.url).searchParams).toString()
    });

    const page = parseInt(new URL(request.url).searchParams.get("page") || "1");
    const size = parseInt(new URL(request.url).searchParams.get("size") || "20");

    return NextResponse.json(
      { 
        error: error?.response?.data?.message || error?.message || "Failed to fetch token listings",
        data: [],
        pagination: { page, size, total: 0, hasNext: false }
      },
      { status: error?.response?.status || 500 }
    );
  }
}
