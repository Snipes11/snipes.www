"use client";

import React, { useEffect, useState } from "react";

export default function GuardisEmbed({
  chainId,
  pairAddress,
}: {
  chainId: string;
  pairAddress: string;
}) {
  const [containerPadding, setContainerPadding] = useState("120%");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1400) {
        setContainerPadding("65%");
      } else {
        setContainerPadding("120%");
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      style={{
        minHeight: "600px",
        paddingBottom: containerPadding,
      }}
    >
      <iframe
        src={`https://app.guardis.finance/chart/${chainId}/${pairAddress}?embed=true&theme=dark&interval=1D`}
        className="absolute w-full h-full top-0 left-0 border-0 rounded-lg"
        title="DexScreener Chart"
        allowFullScreen
      ></iframe>
    </div>
  );
}
