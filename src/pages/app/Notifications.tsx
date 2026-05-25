import { useMemo, useState } from "react";
import { useBills, daysUntil, formatINR } from "@/features/bills/store";
import { useFinance } from "@/features/finance/store";
import { useEmis, emiDaysUntil } from "@/features/emi/store";
import { Bell, AlertTriangle, Sparkles, Repeat, CreditCard, Search, Inbox } from "lucide-react";

type Priority = "urgent" | "high" | "medium" | "low";
type Kind = "emi" | "bill" | "sub" | "ai" | "budget";

interface Notif {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  priority: Priority;
  whenMs: number;
}

const PRIO_TONE: Record<Priority, { color: string; label: string }> = {
  urgent: { color: "0 75% 62%",   label: "Urgent" },
  high:   { color: "42 90% 60%",  label: "High" },
  medium: { color: "212 100% 60%", label: "Medium" },
  low:    { color: "240 5% 60%",  label: "Low" },
};

const KIND_ICON: Record<Kind, typeof Bell> = {
  emi: CreditCard, bill: AlertTriangle, sub: Repeat, ai: Sparkles, budget: Bell,
};

function relTime(ms: number) {
  const diff = ms - Date.now();
  const abs = Math.abs(diff);
  const days = Math.round(diff / 86400000);
  if (abs < 3600000) return `${Math.round(abs / 60000)}m`;
  if (abs < 86400000) return `${Math.round(abs / 3600000)}h`;
  return days > 0 ? `in ${days}d` : `${Math.abs(days)}d ago`;
}

export default function Notifications() {
  const { bills } = useBills();
  const { subs, budgets } = useFinance();
  const { emis } = useEmis();
  const [filter, setFilter] = useState<"all" | Kind>("all");
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<Set<string>>(new Set());

  const notifs: Notif[] = useMemo(() => {
    const list: Notif[] = [];
    const now = Date.now();

    bills.filter(b => b.status === "active" && b.reminder_enabled).forEach(b => {
      const d = daysUntil(b.due_date);
      const t = new Date(b.due_date).getTime();
      let pr: Priority = "low";
      if (d < 0) pr = "urgent";
      else if (d === 0) pr = "urgent";
      else if (d <= 1) pr = "high";
      else if (d <= 3) pr = "medium";
      const body = d < 0 ? `Overdue by ${Math.abs(d)}d — ${formatINR(b.amount)}`
        : d === 0 ? `Due today — ${formatINR(b.amount)}`
        : `Due in ${d}d — ${formatINR(b.amount)}`;
      list.push({ id: `b-${b.id}`, kind: "bill", title: `${b.name}`, body, priority: pr, whenMs: t });
    });

    emis.filter(e => e.status === "active").forEach(e => {
      const d = emiDaysUntil(e.due_date);
      const t = new Date(e.due_date).getTime();
      let pr: Priority = "medium";
      if (d < 0) pr = "urgent";
      else if (d <= 2) pr = "high";
      const body = d < 0 ? `EMI overdue by ${Math.abs(d)}d`
        : d === 0 ? "EMI due today"
        : `EMI of ${formatINR(e.amount)} in ${d}d`;
      list.push({ id: `e-${e.id}`, kind: "emi", title: `${e.lender} ${e.type} loan`, body, priority: pr, whenMs: t });
    });

    subs.forEach(s => {
      const t = new Date(s.renews_on).getTime();
      const d = Math.round((t - now) / 86400000);
      if (d > 7) return;
      const pr: Priority = d <= 1 ? "high" : "medium";
      list.push({ id: `s-${s.id}`, kind: "sub", title: `${s.name} renews`, body: `${formatINR(s.amount)} ${d <= 0 ? "today" : `in ${d}d`}`, priority: pr, whenMs: t });
    });

    budgets.forEach(b => {
      const ratio = b.spent / b.limit;
      if (ratio < 0.8) return;
      const over = ratio >= 1;
      list.push({
        id: `bud-${b.id}`, kind: "budget",
        title: `${b.category} budget ${over ? "exceeded" : "almost full"}`,
        body: `${formatINR(b.spent)} of ${formatINR(b.limit)} (${Math.round(ratio * 100)}%)`,
        priority: over ? "urgent" : "high",
        whenMs: now - 3600000,
      });
    });

    // AI coaching
    const totalBills = bills.filter(b => b.status === "active").reduce((s, b) => s + b.amount, 0);
    const totalEmi = emis.filter(e => e.status === "active").reduce((s, e) => s + e.amount, 0);
    if (totalEmi > 0) {
      list.push({ id: "ai-1", kind: "ai",
        title: "EMI burden insight",
        body: `EMIs eat ${Math.round((totalEmi / 120000) * 100)}% of your income`,
        priority: "medium", whenMs: now - 7200000 });
    }
    if (totalBills > 0) {
      list.push({ id: "ai-2", kind: "ai",
        title: "Spending forecast",
        body: `You may spend ${formatINR(totalBills + totalEmi)} this month on commitments`,
        priority: "low", whenMs: now - 10800000 });
    }

    return list;
  }, [bills, emis, subs, budgets]);

  const filtered = notifs
    .filter(n => filter === "all" || n.kind === filter)
    .filter(n => !query || (n.title + n.body).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => {
      const order: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
      const d = order[a.priority] - order[b.priority];
      return d !== 0 ? d : a.whenMs - b.whenMs;
    });

  const grouped = useMemo(() => {
    const g: Record<Priority, Notif[]> = { urgent: [], high: [], medium: [], low: [] };
    filtered.forEach(n => g[n.priority].push(n));
    return g;
  }, [filtered]);

  const unread = filtered.filter(n => !read.has(n.id)).length;

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unread} unread • AI prioritized
          </p>
        </div>
        {unread > 0 && (
          <button onClick={() => setRead(new Set(filtered.map(n => n.id)))}
            className="rounded-xl surface-high px-3 py-1.5 text-[11px] font-semibold tap-scale">
            Mark all read
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl surface-high px-3 py-2">
        <Search className="h-3.5 w-3.5 text-muted-foreground" />
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search alerts"
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
      </div>

      <div className="mt-3 flex items-center gap-1 overflow-x-auto rounded-xl surface-high p-1 scrollbar-none">
        {(["all","emi","bill","sub","ai","budget"] as const).map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold capitalize tap-scale transition-colors ${
              filter === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl surface-elevated p-12 text-center">
          <Inbox className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">You're all caught up</p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {(Object.keys(grouped) as Priority[]).map(p => grouped[p].length > 0 && (
            <section key={p}>
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: `hsl(${PRIO_TONE[p].color})` }} />
                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: `hsl(${PRIO_TONE[p].color})` }}>
                  {PRIO_TONE[p].label}
                </p>
                <span className="text-[10px] text-muted-foreground">· {grouped[p].length}</span>
              </div>
              <div className="space-y-2">
                {grouped[p].map((n, i) => {
                  const Icon = KIND_ICON[n.kind];
                  const isRead = read.has(n.id);
                  return (
                    <button key={n.id} onClick={() => setRead(r => new Set(r).add(n.id))}
                      className={`group flex w-full items-start gap-3 rounded-2xl p-3.5 text-left tap-scale animate-fade-in ${
                        isRead ? "surface opacity-60" : "surface-elevated"
                      }`}
                      style={{ animationDelay: `${i * 40}ms` }}>
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: `hsl(${PRIO_TONE[p].color} / 0.15)` }}>
                        <Icon className="h-4 w-4" style={{ color: `hsl(${PRIO_TONE[p].color})` }} />
                        {!isRead && (
                          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{n.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{n.body}</p>
                      </div>
                      <span className="text-[10px] tabular-nums text-muted-foreground">{relTime(n.whenMs)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}