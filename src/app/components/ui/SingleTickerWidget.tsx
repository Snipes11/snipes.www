"use client";
import { useEffect, useRef } from "react";

interface TradingViewWidgetProps {
  symbol: string; // Exemple : "BSC:TRUMPUSDT"
}

const TradingViewWidget = ({ symbol }: TradingViewWidgetProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Supprimer l'ancien script s'il existe
    const existingScript = document.getElementById("tradingview-widget-script");
    if (existingScript) {
      existingScript.remove();
    }

    // Création du script
    const script = document.createElement("script");
    script.id = "tradingview-widget-script";
    script.type = "text/javascript";
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbol: symbol, // Utiliser le symbole dynamique passé en prop
      width: "350",
      isTransparent: true,
      colorTheme: "dark",
      locale: "en",
    });

    containerRef.current.appendChild(script);
  }, [symbol]); // Se met à jour à chaque changement de `symbol`

  return (
    <div className="tradingview-widget-container" ref={containerRef}>
      <div className="tradingview-widget-container__widget"></div>
    </div>
  );
};

export default TradingViewWidget;
