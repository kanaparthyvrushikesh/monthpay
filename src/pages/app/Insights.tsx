import { useMemo, useState } from "react";
import { useBills, formatINR } from "@/features/bills/store";
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, ArrowRight, Wand2 } from "lucide-react";

type Insight = {
  id: string;
  Icon: typeof Sparkles;
  title: string;
  body: string;
  tone: "info" | "warn" | "good";
  action?: string;
};

export default function Insights() {
  const { bills } = useBills();
  const [thinking, setThinking] = useState(false);

  const insights = useMemo<Insight[]>(() => {
    const total = bills.reduce((s, b) => s + b.amount, 0);
    const subs = bills.filter(b => b.category === "Subscription").reduce((s, b) => s + b.amount, 0);
    const rent = bills.filter(b => b.category === "Rent").reduce((s, b) => s + b.amount, 0);
    const subsPct = total ? Math.round((subs / total) * 100) : 0;
    return [
      {
        id: "1",
        Icon: TrendingUp,
        title: "Spending up 22% on subscriptions",
        body: `You're at ${formatINR(subs)} this cycle — ${subsPct}% of total. Cancel 1 unused service to save ~${formatINR(Math.round(subs * 0.3))}/mo.`,
        tone: "warn",
        action: "Review subscriptions",
      },
      {
        id: "2",
        Icon: Lightbulb,
        title: "You can save ₹5,000 this month",
        body: `Move rent payment 2 days earlier to avoid late fees. Your rent (${formatINR(rent)}) is your largest fixed cost.`,
        tone: "info",
        action: "Schedule autopay",
      },
      {
        id: "3",
        Icon: Sparkles,
        title: "On track for your monthly goal",
        body: `Estimated end-of-month spend: ${formatINR(Math.round(total * 1.05))}. That's within your ₹30,000 ceiling.`,
        tone: "good",
      },
      {
        id: "4",
        Icon: AlertTriangle,
        title: "Heavy week ahead",
        body: "3 bills are due in the next 5 days. Consider topping up your spending account by ₹6,000.",
        tone: "warn",
        action: "Set aside funds",
      },
    ];
  }, [bills]);

  const refresh = () => {
    setThinking(true);
    setTimeout(() => setThinking(false), 1400);
  };

  return (
    <div className="px-5 pt-12 pb-6 animate-fade-in">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI Insights</p>
          <h1 className="mt-1 text-2xl font-bold">
            Smart <span className="text-gradient">finance assistant</span>
          </h1>
        </div>
      </header>

      {/* Hero AI card */}
      <section
        className="relative mt-6 overflow-hidden rounded-3xl p-5 noise"
        style={{ background: "var(--gradient-balance)", boxShadow: "var(--shadow-glow-purple)" }}
      >
        <div
          aria-hidden
          className="absolute -inset-1/3 opacity-50 animate-mesh-spin"
          style={{ background: "var(--gradient-mesh)" }}
        />
        <div className="relative">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl glass-strong animate-ai-pulse">
              <Wand2 className="h-4 w-4 text-foreground" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-foreground/80">Live analysis</span>
          </div>
          <p className={`mt-4 text-lg font-semibold leading-snug ${thinking ? "shimmer" : ""}`}>
            {thinking
              ? "Re-analyzing your monthly patterns…"
              : "You're spending 18% less on dining out than last month — keep it up."}
          </p>
          <button
            onClick={refresh}
            disabled={thinking}
            className="mt-5 inline-flex items-center gap-2 rounded-full glass-strong px-4 py-2 text-xs font-semibold tap-scale disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {thinking ? "Thinking…" : "Re-analyze"}
          </button>
        </div>
      </section>

      <div className="mt-6 space-y-3">
        {insights.map((i, idx) => (
          <article
            key={i.id}
            className="group relative overflow-hidden rounded-3xl glass gradient-border p-4 animate-fade-in"
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            <div className="flex gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                  i.tone === "warn" ? "bg-warning/15 text-warning" :
                  i.tone === "good" ? "bg-success/15 text-success" :
                  "bg-primary/15 text-primary"
                }`}
              >
                <i.Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold leading-snug">{i.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{i.body}</p>
                {i.action && (
                  <button className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-primary tap-scale">
                    {i.action} <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}