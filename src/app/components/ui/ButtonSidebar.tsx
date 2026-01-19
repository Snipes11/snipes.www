"use client";

import { Button } from "@material-tailwind/react";
import { useDisconnect } from "@reown/appkit/react";
import { useRouter } from "next/navigation";

export default function SidebarButton({
  icon,
  text,
  color = "gray",
  link,
}: {
  icon: React.ReactNode;
  text: string;
  color?: string;
  link?: string;
}) {
  const { disconnect } = useDisconnect();
  const router = useRouter();

  async function handleDisconnect() {
    try {
      await disconnect();
    } catch (error) {
      console.error("Error during disconnect:", error);
    }
  }

  return (
    <Button
      onClick={() => {
        if (text === "Logout") {
          handleDisconnect();
        } else {
          router.push(`/${link}`);
        }
      }}
      variant="text"
      className={`bg-gray-800 border border-gray-700 text-white w-full flex items-center gap-2 px-4 py-3 rounded-lg ${
        color === "red" ? "text-red-500" : ""
      }`}
      placeholder={undefined}
      onPointerEnterCapture={undefined}
      onPointerLeaveCapture={undefined}
      onResize={undefined}
      onResizeCapture={undefined}
    >
      {icon} {text}
    </Button>
  );
}
