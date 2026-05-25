import { Zap, Home, Wifi, Smartphone, Tv, Landmark, Sparkles } from "lucide-react";
import { BillCategory } from "@/features/bills/types";

const map: Record<BillCategory, { Icon: typeof Zap; tint: string }> = {
  Electricity: { Icon: Zap, tint: "text-warning" },
  Rent: { Icon: Home, tint: "text-primary" },
  WiFi: { Icon: Wifi, tint: "text-primary" },
  Mobile: { Icon: Smartphone, tint: "text-success" },
  Subscription: { Icon: Tv, tint: "text-primary" },
  EMI: { Icon: Landmark, tint: "text-warning" },
  Custom: { Icon: Sparkles, tint: "text-muted-foreground" },
};

export function CategoryIcon({ category, className = "" }: { category: BillCategory; className?: string }) {
  const { Icon, tint } = map[category];
  return (
    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl surface-high ${className}`}>
      <Icon className={`h-5 w-5 ${tint}`} />
    </div>
  );
}