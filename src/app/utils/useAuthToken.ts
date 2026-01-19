import { useState, useCallback } from "react";
import Cookies from "js-cookie";
import axios from "axios";

// Définition du type pour la réponse de l'API
interface TokenResponse {
  token: string;
}

// Définition du type pour le hook
interface UseAuthToken {
  token: string | null;
  storeToken: (newToken: string) => void;
  removeToken: () => void;
  getToken: () => Promise<void>;
}

const useAuthToken = (walletAddress?: string): UseAuthToken => {
  const [token, setToken] = useState<string | null>(
    () => Cookies.get("authToken") || null
  );

  const storeToken = useCallback((newToken: string) => {
    const tokenWithoutEncodedSpaces = newToken.replace(/%20/g, " ");

    Cookies.set("authToken", tokenWithoutEncodedSpaces, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    });
    setToken(tokenWithoutEncodedSpaces);
  }, []);

  // Fonction pour supprimer le token (ex: logout)
  const removeToken = useCallback(() => {
    Cookies.remove("authToken");
    setToken(null);
  }, []);

  // Fonction pour récupérer le token depuis l'API
  const getToken = useCallback(async () => {
    if (token || !walletAddress) return; // Ne fait rien si on a déjà un token ou pas de wallet

    try {
      console.log("🔐 Fetching auth token for wallet:", walletAddress);
      const response = await axios.post<TokenResponse>("/api/auth-token", {
        wallet_address: walletAddress,
      });
      console.log("✅ Auth token received");
      storeToken(response.data.token);
    } catch (error) {
      console.error("❌ Error fetching token:", error);
      throw error;
    }
  }, [token, walletAddress, storeToken]);

  return { token, storeToken, removeToken, getToken };
};

export default useAuthToken;
