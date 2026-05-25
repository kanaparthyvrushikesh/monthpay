export type BillCategory =
  | "Electricity"
  | "Rent"
  | "WiFi"
  | "Mobile"
  | "Subscription"
  | "EMI"
  | "Custom";

export type RepeatType = "monthly" | "weekly" | "yearly" | "one-time";

export type BillStatus = "active" | "paid";

export interface Bill {
  id: string;
  name: string;
  amount: number;
  due_date: string; // ISO date
  repeat_type: RepeatType;
  category: BillCategory;
  reminder_enabled: boolean;
  status: BillStatus;
  paid_at?: string;
}