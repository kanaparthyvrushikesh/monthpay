import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBills, daysUntil, formatINR } from "@/features/bills/store";
import { CategoryIcon } from "@/components/monthpay/CategoryIcon";
import {
  Flame, ArrowRight, Check, Sparkles, ScanLine, Users, BarChart3,
  ListChecks, Bell, TrendingUp, Eye, EyeOff, Wallet, Target, Repeat, Trophy, Bot, CreditCard, CalendarDays,
} from "lucide-react";

function useCountUp(target: number, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

const QUICK = [
  { to: "/app/scan", Icon: ScanLine, label: "Scan", tone: "from-[hsl(212_100%_60%)] to-[hsl(265_90%_60%)]" },
  { to: "/app/split", Icon: Users, label: "Split", tone: "from-[hsl(190_95%_55%)] to-[hsl(212_100%_60%)]" },
  { to: "/app/calendar", Icon: CalendarDays, label: "Calendar", tone: "from-[hsl(265_90%_60%)] to-[hsl(0_75%_62%)]" },
  { to: "/app/notifications", Icon: Bell, label: "Alerts", tone: "from-[hsl(42_90%_60%)] to-[hsl(0_75%_62%)]" },
];

const MODULES = [
  { to: "/app/emis", Icon: CreditCard, label: "EMIs", desc: "Loans & tenure", tone: "0 75% 62%" },
  { to: "/app/budgets", Icon: Wallet, label: "Budgets", desc: "Stay under cap", tone: "212 100% 60%" },
  { to: "/app/goals", Icon: Target, label: "Goals", desc: "Save for dreams", tone: "265 90% 60%" },
  { to: "/app/subscriptions", Icon: Repeat, label: "Subscriptions", desc: "Track renewals", tone: "190 95% 55%" },
  { to: "/app/rewards", Icon: Trophy, label: "Rewards", desc: "Earn XP & badges", tone: "42 90% 60%" },
  { to: "/app/bills", Icon: ListChecks, label: "Bills", desc: "All upcoming", tone: "190 95% 55%" },
];

const AI_TIPS = [
  "You spent 22% more on food this month",
  "You can save ₹5,000 by switching plans",
  "Entertainment budget: ₹1,240 left this week",
  "Rent is your top fixed cost — autopay saves time",
];

export default function Home() {
  const { bills, streak, markPaid } = useBills();
  const navigate = useNavigate();
  const [hidden, setHidden] = useState(false);
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTipIdx(i => (i + 1) % AI_TIPS.length), 4000);
    return () => clearInterval(id);
  }, []);

  const { paidAmt, total, remaining, next, upcoming, score } = useMemo(() => {
    const active = bills.filter(b => b.status === "active");
    const paid = bills.filter(b => b.status === "paid");
    const total = bills.reduce((s, b) => s + b.amount, 0);
    const paidAmt = paid.reduce((s, b) => s + b.amount, 0);
    const remaining = active.reduce((s, b) => s + b.amount, 0);
    const sorted = [...active].sort((a, b) => daysUntil(a.due_date) - daysUntil(b.due_date));
    const ratio = total ? paidAmt / total : 0;
    const onTime = bills.length ? paid.length / bills.length : 0;
    const score = Math.round(60 + ratio * 25 + onTime * 15);
    return { paidAmt, total, remaining, next: sorted[0], upcoming: sorted, score };
  }, [bills]);

  const animatedTotal = useCountUp(total);
  const progress = total ? Math.round((paidAmt / total) * 100) : 0;

  return (
    <div className="px-5 pt-12 pb-6 animate-fade-in">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">MonthPay</p>
          <h1 className="mt-1 text-2xl font-bold">Hey there 👋</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full glass px-3 py-1.5">
          <Flame className="h-4 w-4 text-warning animate-flame" />
          <span className="text-xs font-semibold tabular-nums">{streak}</span>
        </div>
      </header>

      {/* Cinematic balance card */}
      <section
        className="relative mt-6 overflow-hidden rounded-[28px] p-6 noise animate-float-slow"
        style={{ background: "var(--gradient-balance)", boxShadow: "var(--shadow-glow-strong)" }}
      >
        <div
          aria-hidden
          className="absolute -inset-1/2 opacity-60 animate-mesh-spin"
          style={{ background: "var(--gradient-mesh)" }}
        />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/80">Total this month</p>
            <button
              onClick={() => setHidden(h => !h)}
              aria-label={hidden ? "Show amount" : "Hide amount"}
              className="flex h-8 w-8 items-center justify-center rounded-full glass-strong tap-scale"
            >
              {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
          <p className="mt-3 text-[42px] font-bold leading-none tracking-tight tabular-nums">
            {hidden ? "₹ • • • • •" : formatINR(animatedTotal)}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl glass-strong p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Paid</p>
              <p className="mt-1 text-base font-semibold text-success tabular-nums">{hidden ? "•••" : formatINR(paidAmt)}</p>
            </div>
            <div className="rounded-2xl glass-strong p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Remaining</p>
              <p className="mt-1 text-base font-semibold tabular-nums">{hidden ? "•••" : formatINR(remaining)}</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-foreground/80">Progress</span>
              <span className="font-semibold">{progress}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/40">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${progress}%`, background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* AI insight strip */}
      <button
        onClick={() => navigate("/app/insights")}
        className="group relative mt-4 flex w-full items-center gap-3 overflow-hidden rounded-2xl glass gradient-border p-3.5 text-left tap-scale"
      >
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl animate-ai-pulse"
          style={{ background: "var(--gradient-ai)" }}
        >
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">AI insight</p>
          <p key={tipIdx} className="truncate text-sm font-medium animate-ticker">
            {AI_TIPS[tipIdx]}
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
      </button>

      {/* Quick actions */}
      <section className="mt-5 grid grid-cols-4 gap-2.5">
        {QUICK.map(q => (
          <button
            key={q.to}
            onClick={() => navigate(q.to)}
            className="group flex flex-col items-center gap-2 rounded-2xl surface p-3 tap-scale"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${q.tone} shadow-[0_4px_16px_-4px_hsl(212_100%_60%/0.4)]`}>
              <q.Icon className="h-4 w-4 text-white" />
            </div>
            <span className="text-[10px] font-medium text-muted-foreground">{q.label}</span>
          </button>
        ))}
      </section>

      {/* Health score + Next due */}
      <section className="mt-5 grid grid-cols-5 gap-3">
        <div className="col-span-2 relative overflow-hidden rounded-3xl surface-elevated p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Health score</p>
          <div className="mt-2 flex items-center justify-center">
            <HealthRing value={score} />
          </div>
          <p className="mt-2 text-center text-[10px] text-muted-foreground">{score >= 85 ? "Excellent" : score >= 70 ? "Healthy" : "Needs care"}</p>
        </div>
        {next && (
          <div className="col-span-3 rounded-3xl surface-elevated p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next due</p>
              <span className="text-[10px] font-semibold text-primary">
                {(() => {
                  const d = daysUntil(next.due_date);
                  return d < 0 ? `${Math.abs(d)}d late` : d === 0 ? "Today" : d === 1 ? "Tmrw" : `${d}d`;
                })()}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2.5">
              <CategoryIcon category={next.category} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{next.name}</p>
                <p className="text-[11px] text-muted-foreground">{next.category}</p>
              </div>
            </div>
            <p className="mt-2 text-lg font-bold tabular-nums">{formatINR(next.amount)}</p>
            <button
              onClick={() => markPaid(next.id)}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-[11px] font-semibold text-primary-foreground glow-primary tap-scale"
            >
              <Check className="h-3.5 w-3.5" /> Mark paid
            </button>
          </div>
        )}
      </section>

      {/* Upcoming */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Upcoming bills</h2>
          <button onClick={() => navigate("/app/bills")} className="flex items-center gap-1 text-xs text-primary tap-scale">
            See all <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {upcoming.slice(0, 4).map((b, i) => {
            const d = daysUntil(b.due_date);
            return (
              <div
                key={b.id}
                className="group relative flex items-center gap-3 overflow-hidden rounded-2xl surface p-3.5 tap-scale animate-fade-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <CategoryIcon category={b.category} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{b.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {d < 0 ? `${Math.abs(d)}d overdue` : d === 0 ? "Due today" : d === 1 ? "Due tomorrow" : `In ${d} days`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold tabular-nums">{formatINR(b.amount)}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{b.category}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mini analytics teaser */}
      <button
        onClick={() => navigate("/app/analytics")}
        className="mt-5 flex w-full items-center gap-3 rounded-2xl glass gradient-border p-4 text-left tap-scale"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
          <BarChart3 className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">View full analytics</p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-success" /> +12% vs last month
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </button>

      {/* Modules grid */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold">Explore</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {MODULES.map((m, i) => (
            <button
              key={m.to}
              onClick={() => navigate(m.to)}
              className="group relative overflow-hidden rounded-2xl surface-elevated p-4 text-left tap-scale animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-30 blur-2xl" style={{ background: `hsl(${m.tone})` }} />
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `hsl(${m.tone} / 0.15)` }}>
                <m.Icon className="h-4 w-4" style={{ color: `hsl(${m.tone})` }} />
              </div>
              <p className="relative mt-3 text-sm font-semibold">{m.label}</p>
              <p className="relative text-[11px] text-muted-foreground">{m.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* AI assistant CTA */}
      <button
        onClick={() => navigate("/app/chat")}
        className="mt-5 flex w-full items-center gap-3 rounded-2xl p-4 text-left tap-scale relative overflow-hidden"
        style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}
      >
        <div aria-hidden className="absolute -inset-1/2 opacity-30 animate-mesh-spin" style={{ background: "var(--gradient-mesh)" }} />
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl glass-strong">
          <Bot className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="relative flex-1">
          <p className="text-sm font-semibold text-primary-foreground">Ask MonthPay AI</p>
          <p className="text-[11px] text-primary-foreground/80">"How much did I spend this month?"</p>
        </div>
        <ArrowRight className="relative h-4 w-4 text-primary-foreground" />
      </button>
    </div>
  );
}

function HealthRing({ value }: { value: number }) {
  const r = 32;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  return (
    <div className="relative h-[88px] w-[88px]">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} stroke="hsl(240 6% 18%)" strokeWidth="6" fill="none" />
        <defs>
          <linearGradient id="hr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="hsl(212 100% 60%)" />
            <stop offset="100%" stopColor="hsl(265 90% 60%)" />
          </linearGradient>
        </defs>
        <circle
          cx="40" cy="40" r={r}
          stroke="url(#hr)" strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold tabular-nums">{value}</span>
      </div>
    </div>
  );
}