import { useState } from "react";
import { useFinance } from "@/features/finance/store";
import { formatINR } from "@/features/bills/store";
import { Plus, Trash2, AlertTriangle, Sparkles } from "lucide-react";

function Ring({ pct, color }: { pct: number; color: string }) {
  const r = 28; const c = 2 * Math.PI * r;
  const dash = (Math.min(pct, 100) / 100) * c;
  return (
    <div className="relative h-[72px] w-[72px]">
      <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90">
        <circle cx="36" cy="36" r={r} stroke="hsl(240 6% 18%)" strokeWidth="6" fill="none" />
        <circle cx="36" cy="36" r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`} style={{ transition: "stroke-dasharray .9s cubic-bezier(.4,0,.2,1)" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums">{Math.round(pct)}%</div>
    </div>
  );
}

export default function Budgets() {
  const { budgets, addBudget, removeBudget } = useFinance();
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState("");
  const [limit, setLimit] = useState("");

  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const overall = totalLimit ? (totalSpent / totalLimit) * 100 : 0;

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Budgets</p>
          <h1 className="mt-1 text-2xl font-bold">This month</h1>
        </div>
        <button onClick={() => setOpen(o => !o)} className="flex h-10 w-10 items-center justify-center rounded-full text-primary-foreground tap-scale" style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}>
          <Plus className="h-5 w-5" />
        </button>
      </header>

      <section className="relative mt-6 overflow-hidden rounded-[28px] p-6 noise" style={{ background: "var(--gradient-balance)", boxShadow: "var(--shadow-glow-strong)" }}>
        <div aria-hidden className="absolute -inset-1/2 opacity-50 animate-mesh-spin" style={{ background: "var(--gradient-mesh)" }} />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/80">Overall budget</p>
          <p className="mt-2 text-4xl font-bold tabular-nums">{formatINR(totalSpent)} <span className="text-sm font-medium text-muted-foreground">/ {formatINR(totalLimit)}</span></p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-black/40">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(overall, 100)}%`, background: overall > 90 ? "hsl(var(--destructive))" : "var(--gradient-ai)" }} />
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px] text-foreground/85">
            <Sparkles className="h-3.5 w-3.5" />
            {overall > 85 ? "AI: You're nearing your monthly cap" : `AI: ${formatINR(totalLimit - totalSpent)} left to spend`}
          </div>
        </div>
      </section>

      {open && (
        <div className="mt-4 rounded-2xl surface-elevated p-4 animate-scale-in">
          <p className="text-xs font-semibold text-muted-foreground">New budget</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input value={cat} onChange={e => setCat(e.target.value)} placeholder="Category" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={limit} onChange={e => setLimit(e.target.value)} placeholder="₹ Limit" inputMode="numeric" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <button
            disabled={!cat || !limit}
            onClick={() => { addBudget({ category: cat, limit: Number(limit), spent: 0 }); setCat(""); setLimit(""); setOpen(false); }}
            className="mt-3 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground glow-primary tap-scale disabled:opacity-50"
          >Add budget</button>
        </div>
      )}

      <section className="mt-6 space-y-3">
        {budgets.map((b, i) => {
          const pct = b.limit ? (b.spent / b.limit) * 100 : 0;
          const danger = pct >= 90;
          const color = danger ? "hsl(var(--destructive))" : pct > 70 ? "hsl(var(--warning))" : "hsl(var(--primary))";
          return (
            <div key={b.id} className="group relative flex items-center gap-4 overflow-hidden rounded-2xl surface p-4 tap-scale animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <Ring pct={pct} color={color} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{b.category}</p>
                  {danger && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
                </div>
                <p className="text-[11px] text-muted-foreground tabular-nums">{formatINR(b.spent)} of {formatINR(b.limit)}</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: color, transition: "width .8s" }} />
                </div>
              </div>
              <button onClick={() => removeBudget(b.id)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground tap-scale hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
