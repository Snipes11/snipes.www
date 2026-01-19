import { useMutation } from "@tanstack/react-query";
import axios from "axios";

const createAffiliate = async (affData: any) => {
  const response = await axios.post("/api/affiliates", affData);
  return response;
};

const useAffiliateCreate = () => {
  const { mutateAsync, data, error, isPending, isSuccess, isError } =
    useMutation({
      mutationFn: createAffiliate,
    });

  return {
    createAffiliate: mutateAsync,
    data,
    loading: isPending,
    success: isSuccess,
    error: isError ? error.message : null,
  };
};

export default useAffiliateCreate;
