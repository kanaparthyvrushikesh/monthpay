import { Bill } from "@/features/bills/types";
import { CategoryIcon } from "./CategoryIcon";
import { daysUntil, formatINR, useBills } from "@/features/bills/store";
import { useFinance } from "@/features/finance/store";
import { Check, Pencil, Trash2, BellOff, Bell } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

function statusMeta(b: Bill) {
  if (b.status === "paid") return { dot: "bg-success", label: "Paid", tone: "text-success" };
  const d = daysUntil(b.due_date);
  if (d <= 1) return { dot: "bg-destructive", label: d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? "Due today" : "Due tomorrow", tone: "text-destructive" };
  if (d <= 5) return { dot: "bg-warning", label: `In ${d} days`, tone: "text-warning" };
  return { dot: "bg-muted-foreground", label: `In ${d} days`, tone: "text-muted-foreground" };
}

export function BillRow({ bill, allowQuickEdit = false }: { bill: Bill; allowQuickEdit?: boolean }) {
  const { markPaid, markUnpaid, deleteBill, restoreBill, updateBill, streak } = useBills();
  const { awardXp, unlockBadge } = useFinance();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: bill.name,
    amount: String(bill.amount),
    due_date: bill.due_date.slice(0, 10),
    reminder_enabled: bill.reminder_enabled,
  });
  const meta = statusMeta(bill);
  const urgent = bill.status === "active" && daysUntil(bill.due_date) <= 1;

  const handleDelete = () => {
    const removed = deleteBill(bill.id);
    if (removed) {
      toast("Bill deleted", {
        description: removed.name,
        action: { label: "Undo", onClick: () => restoreBill(removed) },
        duration: 5000,
      });
    }
  };

  const saveQuick = () => {
    const amt = Number(draft.amount);
    if (!draft.name.trim() || !amt || !draft.due_date) {
      toast.error("Fill all fields");
      return;
    }
    updateBill(bill.id, {
      name: draft.name.trim(),
      amount: amt,
      due_date: new Date(draft.due_date).toISOString(),
      reminder_enabled: draft.reminder_enabled,
    });
    setEditing(false);
    toast.success("Updated");
  };

  const handleMarkPaid = () => {
    markPaid(bill.id);
    const onTime = daysUntil(bill.due_date) >= 0;
    const xp = onTime ? 50 : 25;
    const { leveledUp, newLevel } = awardXp(xp);
    const newStreak = streak + 1;

    const milestones: Record<number, string> = { 5: "x2", 10: "x5", 30: "x6" };
    const badgeId = milestones[newStreak];
    const unlocked = badgeId ? unlockBadge(badgeId) : false;

    if (leveledUp) {
      toast.success(`Level up! You're now Level ${newLevel} 🚀`, { description: `+${xp} XP earned` });
    } else if (unlocked) {
      toast.success(`Badge unlocked: ${newStreak}-day streak 🔥`, { description: `+${xp} XP · keep it going` });
    } else {
      toast.success(`+${xp} XP · ${newStreak}-day streak 🔥`, { description: onTime ? "Paid on time — nice." : "Better late than never." });
    }
  };

  const handleMarkUnpaid = () => {
    const onTime = daysUntil(bill.due_date) >= 0;
    const xp = onTime ? 50 : 25;
    markUnpaid(bill.id);
    awardXp(-xp);
    const newStreak = Math.max(0, streak - 1);
    toast(`Reverted · -${xp} XP`, { description: `Streak: ${newStreak} day${newStreak === 1 ? "" : "s"}` });
  };

  return (
    <div
      className={`group rounded-3xl surface p-4 transition-all duration-300 ${
        bill.status === "paid" ? "opacity-70" : ""
      } ${urgent ? "ring-1 ring-destructive/40 animate-pulse-soft" : ""}`}
    >
      <div className="flex items-center gap-3">
        <CategoryIcon category={bill.category} />
        <div className="min-w-0 flex-1">
          {editing ? (
            <Input
              value={draft.name}
              onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
              className="h-9 surface-high border-border"
            />
          ) : (
            <div className="flex items-center gap-2">
              <p className="truncate text-[15px] font-semibold">{bill.name}</p>
              {bill.reminder_enabled ? (
                <Bell className="h-3 w-3 text-muted-foreground" />
              ) : (
                <BellOff className="h-3 w-3 text-muted-foreground/50" />
              )}
            </div>
          )}
          <div className="mt-1 flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            <span className={`text-xs ${meta.tone}`}>{meta.label}</span>
          </div>
        </div>
        <div className="text-right">
          {editing ? (
            <Input
              type="number"
              value={draft.amount}
              onChange={e => setDraft(d => ({ ...d, amount: e.target.value }))}
              className="h-9 w-24 surface-high border-border text-right"
            />
          ) : (
            <p className="text-base font-bold tabular-nums">{formatINR(bill.amount)}</p>
          )}
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{bill.category}</p>
        </div>
      </div>

      {editing && (
        <div className="mt-3 grid grid-cols-2 gap-2 animate-fade-in">
          <Input
            type="date"
            value={draft.due_date}
            onChange={e => setDraft(d => ({ ...d, due_date: e.target.value }))}
            className="h-9 surface-high border-border"
          />
          <button
            onClick={() => setDraft(d => ({ ...d, reminder_enabled: !d.reminder_enabled }))}
            className={`flex h-9 items-center justify-center gap-2 rounded-xl text-xs font-medium tap-scale ${
              draft.reminder_enabled ? "bg-primary/15 text-primary" : "surface-high text-muted-foreground"
            }`}
          >
            {draft.reminder_enabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            Reminder {draft.reminder_enabled ? "on" : "off"}
          </button>
        </div>
      )}

      {(allowQuickEdit || bill.status === "paid") && (
        <div className="mt-3 flex items-center gap-2">
          {bill.status === "active" ? (
            <button
              onClick={handleMarkPaid}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-success/15 py-2 text-xs font-semibold text-success tap-scale"
            >
              <Check className="h-3.5 w-3.5" /> Mark paid
            </button>
          ) : (
            <button
              onClick={handleMarkUnpaid}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl surface-high py-2 text-xs font-semibold text-muted-foreground tap-scale"
            >
              Undo paid
            </button>
          )}
          {allowQuickEdit && (
            <>
              {editing ? (
                <button
                  onClick={saveQuick}
                  className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground tap-scale"
                >
                  Save
                </button>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  aria-label="Edit"
                  className="rounded-xl surface-high p-2 text-muted-foreground tap-scale"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={handleDelete}
                aria-label="Delete"
                className="rounded-xl surface-high p-2 text-destructive tap-scale"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}