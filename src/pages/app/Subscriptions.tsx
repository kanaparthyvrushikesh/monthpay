import { useState, useMemo } from "react";
import { useFinance } from "@/features/finance/store";
import { formatINR } from "@/features/bills/store";
import { Plus, Trash2, Calendar, TrendingUp } from "lucide-react";

function daysTo(iso: string) {
  const d = new Date(iso); d.setHours(0, 0, 0, 0);
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

export default function Subscriptions() {
  const { subs, addSub, removeSub } = useFinance();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(""); const [amount, setAmount] = useState("");

  const sorted = useMemo(() => [...subs].sort((a, b) => daysTo(a.renews_on) - daysTo(b.renews_on)), [subs]);
  const monthly = subs.reduce((s, x) => s + x.amount, 0);
  const yearly = monthly * 12;

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Subscriptions</p>
          <h1 className="mt-1 text-2xl font-bold">{subs.length} active</h1>
        </div>
        <button onClick={() => setOpen(o => !o)} className="flex h-10 w-10 items-center justify-center rounded-full text-primary-foreground tap-scale" style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}>
          <Plus className="h-5 w-5" />
        </button>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-3xl surface-elevated p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Per month</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{formatINR(monthly)}</p>
        </div>
        <div className="relative overflow-hidden rounded-3xl p-4" style={{ background: "var(--gradient-balance)" }}>
          <p className="text-[10px] uppercase tracking-wider text-foreground/80">Per year</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{formatINR(yearly)}</p>
          <TrendingUp className="absolute right-3 top-3 h-4 w-4 text-foreground/60" />
        </div>
      </section>

      {open && (
        <div className="mt-4 rounded-2xl surface-elevated p-4 animate-scale-in">
          <p className="text-xs font-semibold text-muted-foreground">New subscription</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Service" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={amount} onChange={e => setAmount(e.target.value)} placeholder="₹ Amount" inputMode="numeric" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <button
            disabled={!name || !amount}
            onClick={() => { addSub({ name, amount: Number(amount), renews_on: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10), logo: name.charAt(0).toUpperCase(), color: "212 100% 60%" }); setName(""); setAmount(""); setOpen(false); }}
            className="mt-3 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground glow-primary tap-scale disabled:opacity-50"
          >Add</button>
        </div>
      )}

      <section className="mt-6 space-y-2.5">
        {sorted.map((s, i) => {
          const d = daysTo(s.renews_on);
          return (
            <div key={s.id} className="group relative flex items-center gap-3 overflow-hidden rounded-2xl surface p-3.5 tap-scale animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl text-base font-bold text-white shadow-[0_4px_16px_-4px_hsl(0_0%_0%/0.5)]" style={{ background: `hsl(${s.color})` }}>
                {s.logo}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{s.name}</p>
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {d <= 0 ? "Renews today" : d === 1 ? "Renews tomorrow" : `Renews in ${d}d`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold tabular-nums">{formatINR(s.amount)}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">monthly</p>
              </div>
              <button onClick={() => removeSub(s.id)} className="ml-1 text-muted-foreground hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
