import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBills } from "@/features/bills/store";
import { BillCategory, RepeatType } from "@/features/bills/types";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Bell, BellOff, Check } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES: BillCategory[] = ["Electricity", "Rent", "WiFi", "Mobile", "Subscription", "EMI", "Custom"];
const REPEATS: { value: RepeatType; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "yearly", label: "Yearly" },
  { value: "one-time", label: "One-time" },
];

export default function AddBill() {
  const { addBill } = useBills();
  const navigate = useNavigate();
  const [category, setCategory] = useState<BillCategory>("Subscription");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [repeat, setRepeat] = useState<RepeatType>("monthly");
  const [reminder, setReminder] = useState(true);
  const [shake, setShake] = useState(false);

  const submit = () => {
    const amt = Number(amount);
    if (!name.trim() || !amt || !date) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      toast.error("Fill name, amount, and date");
      return;
    }
    addBill({
      name: name.trim(),
      amount: amt,
      due_date: new Date(date).toISOString(),
      repeat_type: repeat,
      category,
      reminder_enabled: reminder,
    });
    toast.success("Bill added");
    navigate("/app");
  };

  return (
    <div className="px-5 pt-12 animate-fade-in">
      <header className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="rounded-full surface-high p-2 tap-scale" aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h1 className="text-xl font-bold">Add bill</h1>
      </header>

      <div className="mt-7 space-y-6">
        <div>
          <p className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">Category</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-xs font-medium tap-scale transition-colors ${
                  category === c
                    ? "bg-primary text-primary-foreground glow-primary"
                    : "surface-high text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className={`space-y-4 ${shake ? "animate-shake" : ""}`}>
          <div>
            <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Name</label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Netflix"
              className="h-12 surface-high border-border text-base"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Amount</label>
              <Input
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0"
                className="h-12 surface-high border-border text-base font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">Due date</label>
              <Input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="h-12 surface-high border-border text-base"
              />
            </div>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs uppercase tracking-wider text-muted-foreground">Repeat</p>
          <div className="flex gap-2">
            {REPEATS.map(r => (
              <button
                key={r.value}
                onClick={() => setRepeat(r.value)}
                className={`flex-1 rounded-2xl py-2.5 text-xs font-medium tap-scale ${
                  repeat === r.value ? "bg-primary/15 text-primary" : "surface-high text-muted-foreground"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setReminder(v => !v)}
          className="flex w-full items-center justify-between rounded-2xl surface p-4 tap-scale"
        >
          <div className="flex items-center gap-3">
            {reminder ? <Bell className="h-4 w-4 text-primary" /> : <BellOff className="h-4 w-4 text-muted-foreground" />}
            <div className="text-left">
              <p className="text-sm font-medium">Reminders</p>
              <p className="text-[11px] text-muted-foreground">3d, 1d & on due date</p>
            </div>
          </div>
          <div className={`h-6 w-11 rounded-full transition-colors ${reminder ? "bg-primary" : "bg-surface-high"}`}>
            <div
              className={`mt-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                reminder ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </div>
        </button>

        <button
          onClick={submit}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground glow-primary tap-scale"
        >
          <Check className="h-4 w-4" /> Save bill
        </button>
      </div>
    </div>
  );
}