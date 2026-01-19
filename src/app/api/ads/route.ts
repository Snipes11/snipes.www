import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function POST(req: Request) {
  try {
    // Récupérer le token des headers
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.error("❌ Missing or invalid authorization token");
      return NextResponse.json(
        { error: "Unauthorized: Missing or invalid token" },
        { status: 401 }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    console.log("✓ Auth token present:", token.substring(0, 10) + "...");

    // Extraire les données envoyées dans le body
    const adData = await req.json();
    if (!adData) {
      console.error("❌ Missing ad data in request body");
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    console.log("📤 Sending ad data to backend:", {
      url: getServerApiUrl("ads"),
      dataKeys: Object.keys(adData),
    });

    // Envoyer la requête à l'API externe avec le token
    const { data } = await axios.post(
      getServerApiUrl("ads"),
      adData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("✅ Ad created successfully");
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error("❌ API Error Details:");
    console.error("  Message:", error?.message);
    console.error("  Status:", error?.response?.status);
    console.error("  Response:", error?.response?.data);
    console.error("  URL:", error?.config?.url);

    // Return more detailed error information
    const errorMessage = error?.response?.data?.message || error?.response?.data?.error || error?.message || "Error creating ad";
    const statusCode = error?.response?.status || 500;

    return NextResponse.json(
      { 
        error: errorMessage,
        details: error?.response?.data,
        backendUrl: getServerApiUrl("ads")
      },
      { status: statusCode }
    );
  }
}
