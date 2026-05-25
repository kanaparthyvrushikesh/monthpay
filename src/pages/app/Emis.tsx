import { useMemo } from "react";
import { useEmis, emiDaysUntil, type Emi } from "@/features/emi/store";
import { formatINR } from "@/features/bills/store";
import { Sparkles, AlertTriangle, CheckCircle2, Clock, TrendingUp } from "lucide-react";

function statusTone(days: number) {
  if (days < 0) return { label: "Overdue", color: "0 75% 62%", icon: AlertTriangle };
  if (days <= 3) return { label: "Upcoming", color: "42 90% 60%", icon: Clock };
  return { label: "Safe", color: "152 60% 52%", icon: CheckCircle2 };
}

function Ring({ value, color }: { value: number; color: string }) {
  const r = 26, c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <div className="relative h-[68px] w-[68px]">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle cx="32" cy="32" r={r} stroke="hsl(240 6% 18%)" strokeWidth="5" fill="none" />
        <circle cx="32" cy="32" r={r} stroke={`hsl(${color})`} strokeWidth="5" fill="none" strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px hsl(${color}/0.6))` }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums">
        {Math.round(value)}%
      </div>
    </div>
  );
}

function Countdown({ days }: { days: number }) {
  const abs = Math.abs(days);
  const tone = statusTone(days);
  const label = days < 0 ? `${abs}d late` : days === 0 ? "Today" : days === 1 ? "Tmrw" : `${days}d`;
  return (
    <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
      style={{ background: `hsl(${tone.color} / 0.15)`, color: `hsl(${tone.color})` }}>
      {label}
    </span>
  );
}

function EmiCard({ e }: { e: Emi }) {
  const days = emiDaysUntil(e.due_date);
  const tone = statusTone(days);
  const progress = (e.tenure_paid / e.tenure_total) * 100;
  const remaining = e.tenure_total - e.tenure_paid;
  const { markEmiPaid } = useEmis();

  return (
    <div className="group relative overflow-hidden rounded-3xl glass p-4 animate-fade-in">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-30 blur-3xl"
        style={{ background: `hsl(${e.color})` }} />
      <div className="relative flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-bold text-primary-foreground"
          style={{ background: `hsl(${e.color})`, boxShadow: `0 6px 18px -6px hsl(${e.color}/0.6)` }}>
          {e.logo}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{e.lender}</p>
            <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
              {e.type}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {remaining} of {e.tenure_total} months left
          </p>
        </div>
        <div className="text-right">
          <p className="text-base font-bold tabular-nums">{formatINR(e.amount)}</p>
          <Countdown days={days} />
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-4">
        <Ring value={progress} color={e.color} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            <tone.icon className="h-3 w-3" style={{ color: `hsl(${tone.color})` }} />
            {tone.label}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Closes in <span className="font-semibold text-foreground">{remaining}</span> months
          </p>
          <p className="text-[11px] text-muted-foreground">
            Principal <span className="font-semibold text-foreground tabular-nums">{formatINR(e.principal)}</span>
          </p>
        </div>
        <button onClick={() => markEmiPaid(e.id)}
          className="rounded-xl bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground tap-scale glow-primary">
          Pay EMI
        </button>
      </div>
    </div>
  );
}

export default function Emis() {
  const { emis } = useEmis();
  const sorted = useMemo(() => [...emis].filter(e => e.status === "active")
    .sort((a, b) => emiDaysUntil(a.due_date) - emiDaysUntil(b.due_date)), [emis]);

  const totalMonthly = sorted.reduce((s, e) => s + e.amount, 0);
  const overdue = sorted.filter(e => emiDaysUntil(e.due_date) < 0).length;
  const upcoming = sorted.filter(e => { const d = emiDaysUntil(e.due_date); return d >= 0 && d <= 3; }).length;
  const incomeAssumption = 120000;
  const burdenPct = Math.round((totalMonthly / incomeAssumption) * 100);

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <h1 className="text-2xl font-bold">EMI Engine</h1>
      <p className="mt-1 text-sm text-muted-foreground">Track every loan, never miss a date.</p>

      <section className="mt-5 grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl surface-elevated p-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Monthly</p>
          <p className="mt-1 text-sm font-bold tabular-nums">{formatINR(totalMonthly)}</p>
        </div>
        <div className="rounded-2xl surface-elevated p-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Upcoming</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-warning">{upcoming}</p>
        </div>
        <div className="rounded-2xl surface-elevated p-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Overdue</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-destructive">{overdue}</p>
        </div>
      </section>

      <button className="mt-4 flex w-full items-center gap-3 rounded-2xl glass gradient-border p-3.5 text-left tap-scale">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl animate-ai-pulse"
          style={{ background: "var(--gradient-ai)" }}>
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">AI insight</p>
          <p className="truncate text-sm font-medium">
            You spend <span className="font-bold">{burdenPct}%</span> of income on EMIs
          </p>
        </div>
        <TrendingUp className="h-4 w-4 text-muted-foreground" />
      </button>

      <section className="mt-5 space-y-3">
        {sorted.length === 0 ? (
          <div className="rounded-3xl surface-elevated p-10 text-center text-sm text-muted-foreground">
            No active EMIs
          </div>
        ) : sorted.map(e => <EmiCard key={e.id} e={e} />)}
      </section>
    </div>
  );
}