import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function POST(req: Request) {
  try {
    // Récupération des données JSON envoyées dans la requête
    const affData = await req.json();
    console.log("console log aff data : ", affData);

    // Vérification si les données nécessaires sont présentes
    if (!affData || !affData.chain_id || !affData.wallet_address) {
      return NextResponse.json(
        {
          error:
            "Missing parameters: chain_id and wallet_address are required.",
        },
        { status: 400 }
      );
    }

    // Envoi de la requête POST vers l'API externe
    const { data } = await axios.post(
      getServerApiUrl("affiliates"),
      affData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    // Si tout se passe bien, on retourne les données reçues de l'API
    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    // Si une erreur survient, on vérifie la source de l'erreur

    console.error(
      "API Error:",
      error?.response?.data || error?.message || error
    );

    // En cas d'erreur de réponse de l'API
    if (error?.response) {
      // Si la réponse de l'API contient des informations d'erreur, on les envoie dans la réponse
      return NextResponse.json(
        {
          error:
            error?.response?.data?.message ||
            error?.response?.data ||
            "Error occurred while processing the affiliate creation.",
        },
        { status: error?.response?.status || 500 }
      );
    }

    // Si l'erreur n'est pas liée à une réponse d'API (ex : problème réseau), on renvoie une erreur générique
    return NextResponse.json(
      { error: error?.message || "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
