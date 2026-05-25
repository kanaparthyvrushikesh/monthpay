import { useBills, formatINR } from "@/features/bills/store";
import { Flame, Bell, Shield, LogOut, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { bills, streak } = useBills();
  const navigate = useNavigate();
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const paid = bills.filter(b => b.status === "paid").length;

  const items = [
    { Icon: Bell, label: "Notifications", desc: "Manage reminders" },
    { Icon: Shield, label: "Privacy", desc: "Your data is secure" },
  ];

  return (
    <div className="px-5 pt-12 animate-fade-in">
      <h1 className="text-2xl font-bold">Profile</h1>

      <section className="mt-6 rounded-3xl surface-elevated p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
            M
          </div>
          <div>
            <p className="text-base font-semibold">MonthPay user</p>
            <p className="text-xs text-muted-foreground">+91 •••• •• 1234</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl surface p-3">
            <Flame className="mx-auto h-4 w-4 text-warning" />
            <p className="mt-1 text-sm font-bold tabular-nums">{streak}</p>
            <p className="text-[10px] text-muted-foreground">Streak</p>
          </div>
          <div className="rounded-2xl surface p-3">
            <p className="text-sm font-bold tabular-nums">{paid}</p>
            <p className="text-[10px] text-muted-foreground">Paid</p>
          </div>
          <div className="rounded-2xl surface p-3">
            <p className="text-sm font-bold tabular-nums">{formatINR(total)}</p>
            <p className="text-[10px] text-muted-foreground">Tracked</p>
          </div>
        </div>
      </section>

      <section className="mt-5 space-y-2">
        {items.map(({ Icon, label, desc }) => (
          <button key={label} className="flex w-full items-center gap-3 rounded-2xl surface p-4 tap-scale">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl surface-high">
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium">{label}</p>
              <p className="text-[11px] text-muted-foreground">{desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
        <button
          onClick={() => navigate("/")}
          className="flex w-full items-center gap-3 rounded-2xl surface p-4 tap-scale"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl surface-high">
            <LogOut className="h-4 w-4 text-destructive" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium">Sign out</p>
          </div>
        </button>
      </section>
    </div>
  );
}