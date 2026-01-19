import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useSearchParams } from "next/navigation";

export function useAffiliate() {
  const searchParams = useSearchParams();
  const [affiliate, setAffiliate] = useState<string | null>(null);

  const searchParamsString = searchParams.toString();

  useEffect(() => {
    const aff = searchParams.get("aff");
    const existingAff = Cookies.get("affiliate");

    if (aff && !existingAff) {
      Cookies.set("affiliate", aff, { path: "/" });
      localStorage.setItem("affiliate", aff);
      setAffiliate(aff);
      console.log("Affiliate saved:", aff);
    } else if (existingAff) {
      setAffiliate(existingAff);
      console.log("Existing affiliate detected:", existingAff);
    }
  }, [searchParamsString]);

  return affiliate;
}
