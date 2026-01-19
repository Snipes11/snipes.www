import { Alert } from "@material-tailwind/react";
import { useEffect } from "react";
import { MdErrorOutline } from "react-icons/md";
import { FaCheck } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";
import { GetAlertInterface } from "@/app/interface/GetAlert.interface";

export function GetAlert({ message, type, setOpen }: GetAlertInterface) {
  useEffect(() => {
    const timer = setTimeout(() => setOpen(false), 5000);

    return () => clearTimeout(timer);
  }, [setOpen]);

  return (
    <Alert
      action={
        <button
          onClick={() => setOpen(false)}
          className="ml-2 text-lg text-gray-500 hover:text-gray-700 focus:outline-none"
        >
          <IoClose />
        </button>
      }
      animate={{
        mount: { x: 0 },
        unmount: { x: 100 },
      }}
      icon={
        type === "error" ? (
          <MdErrorOutline className="h-5 w-5" />
        ) : (
          <FaCheck className="h-5 w-5" />
        )
      }
      className={`fixed bottom-5 right-5 z-50 max-w-xs rounded-lg border-l-4 text-xs p-2 flex items-center gap-2 transition-all duration-300 ${
        type === "error"
          ? "border-red-500 bg-red-100 text-red-500"
          : "border-green-500 bg-green-100 text-green-500"
      }`}
    >
      <div className="flex items-center justify-between w-full">
        <span className="flex-1">{message}</span>
      </div>
    </Alert>
  );
}
