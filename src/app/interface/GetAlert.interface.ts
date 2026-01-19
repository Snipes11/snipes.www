export interface GetAlertInterface {
  message: string;
  type: "error" | "success";
  setOpen: (open: boolean) => void;
}
