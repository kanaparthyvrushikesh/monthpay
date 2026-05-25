import { useMemo, useState } from "react";
import { useBills, daysUntil } from "@/features/bills/store";
import { BillRow } from "@/components/monthpay/BillRow";

export default function Bills() {
  const { bills } = useBills();
  const [tab, setTab] = useState<"active" | "paid">("active");

  const list = useMemo(() => {
    const filtered = bills.filter(b => b.status === tab);
    return filtered.sort((a, b) =>
      tab === "active"
        ? daysUntil(a.due_date) - daysUntil(b.due_date)
        : (b.paid_at || "").localeCompare(a.paid_at || "")
    );
  }, [bills, tab]);

  return (
    <div className="px-5 pt-12 animate-fade-in">
      <h1 className="text-2xl font-bold">Bills</h1>
      <p className="mt-1 text-sm text-muted-foreground">Edit, delete, or mark paid — quickly.</p>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl surface-high p-1">
        {(["active", "paid"] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl py-2.5 text-xs font-semibold capitalize tap-scale transition-colors ${
              tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {t} ({bills.filter(b => b.status === t).length})
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2.5">
        {list.length === 0 && (
          <div className="rounded-3xl surface p-10 text-center">
            <p className="text-sm text-muted-foreground">No {tab} bills yet</p>
          </div>
        )}
        {list.map(b => (
          <BillRow key={b.id} bill={b} allowQuickEdit />
        ))}
      </div>
    </div>
  );
}