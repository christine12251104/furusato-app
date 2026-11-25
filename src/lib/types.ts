export type ApplicationMethod = "onestop" | "tax-return";
export type ApplicationChannel = "paper" | "online";
export type ApplicationStatus = "unsubmitted" | "submitted";
export type DeliveryStatus = "pending" | "arrived";

export type Donation = {
  id: string;
  date: string;
  municipality: string;
  amount: number;
  hasGift: boolean;
  giftName: string;
  expectedArrival: string;
  portal: string;
  memo: string;
  applicationStatus: ApplicationStatus;
  deliveryStatus: DeliveryStatus;
};

export type Settings = {
  fiscalYear: number;
  limit: number;
  method: ApplicationMethod;
  channel: ApplicationChannel;
};

export type Account = {
  nickname: string;
  email: string;
  password: string;
};

export type DonationFormValues = {
  date: string;
  municipality: string;
  amount: string;
  hasGift: boolean;
  giftName: string;
  expectedArrival: string;
  portal: string;
  memo: string;
};

export const defaultSettings: Settings = {
  fiscalYear: 2026,
  limit: 60000,
  method: "onestop",
  channel: "paper",
};
