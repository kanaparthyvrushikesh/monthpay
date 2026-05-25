import { useState } from "react";
import { useFinance } from "@/features/finance/store";
import { formatINR } from "@/features/bills/store";
import { Plus, Trash2, Sparkles, Target } from "lucide-react";

export default function Goals() {
  const { goals, addGoal, contributeGoal, removeGoal } = useFinance();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [emoji, setEmoji] = useState("🎯");

  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Goals</p>
          <h1 className="mt-1 text-2xl font-bold">Save smarter</h1>
        </div>
        <button onClick={() => setOpen(o => !o)} className="flex h-10 w-10 items-center justify-center rounded-full text-primary-foreground tap-scale" style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}>
          <Plus className="h-5 w-5" />
        </button>
      </header>

      <section className="relative mt-6 overflow-hidden rounded-[28px] p-6 noise" style={{ background: "var(--gradient-balance)", boxShadow: "var(--shadow-glow-strong)" }}>
        <div aria-hidden className="absolute -inset-1/2 opacity-50 animate-mesh-spin" style={{ background: "var(--gradient-mesh)" }} />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/80">Total saved</p>
          <p className="mt-2 text-4xl font-bold tabular-nums">{formatINR(totalSaved)}</p>
          <p className="mt-1 text-xs text-muted-foreground">across {goals.length} goals · {formatINR(totalTarget - totalSaved)} to go</p>
        </div>
      </section>

      {open && (
        <div className="mt-4 rounded-2xl surface-elevated p-4 animate-scale-in">
          <p className="text-xs font-semibold text-muted-foreground">New goal</p>
          <div className="mt-3 grid grid-cols-[48px_1fr_1fr] gap-2">
            <input value={emoji} onChange={e => setEmoji(e.target.value.slice(0, 2))} className="rounded-xl bg-secondary px-2 py-2 text-center text-lg outline-none" />
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Goal name" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={target} onChange={e => setTarget(e.target.value)} placeholder="₹ Target" inputMode="numeric" className="rounded-xl bg-secondary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <button
            disabled={!name || !target}
            onClick={() => { addGoal({ name, target: Number(target), saved: 0, deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 180).toISOString().slice(0, 10), emoji }); setName(""); setTarget(""); setOpen(false); }}
            className="mt-3 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground glow-primary tap-scale disabled:opacity-50"
          >Create goal</button>
        </div>
      )}

      <section className="mt-6 space-y-3">
        {goals.map((g, i) => {
          const pct = g.target ? (g.saved / g.target) * 100 : 0;
          const monthsLeft = Math.max(1, Math.round((new Date(g.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)));
          const perMonth = Math.max(0, Math.round((g.target - g.saved) / monthsLeft));
          return (
            <div key={g.id} className="relative overflow-hidden rounded-3xl surface-elevated p-5 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-3xl" style={{ background: "var(--gradient-ai)" }} />
              <div className="relative flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-2xl">{g.emoji}</div>
                  <div>
                    <p className="text-sm font-semibold">{g.name}</p>
                    <p className="text-[11px] text-muted-foreground">{formatINR(g.saved)} of {formatINR(g.target)}</p>
                  </div>
                </div>
                <button onClick={() => removeGoal(g.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="relative mt-4 h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full" style={{ width: `${Math.min(pct, 100)}%`, background: "var(--gradient-ai)", transition: "width .9s" }} />
              </div>
              <div className="relative mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" />Save {formatINR(perMonth)}/mo to finish on time</span>
                <span className="font-semibold text-foreground tabular-nums">{Math.round(pct)}%</span>
              </div>
              <div className="relative mt-4 grid grid-cols-3 gap-2">
                {[500, 1000, 2500].map(v => (
                  <button key={v} onClick={() => contributeGoal(g.id, v)} className="rounded-xl bg-secondary py-2 text-xs font-semibold tap-scale hover:bg-primary hover:text-primary-foreground transition-colors">
                    +{formatINR(v)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {goals.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-3xl surface p-10 text-center">
            <Target className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No goals yet — set your first one</p>
          </div>
        )}
      </section>
    </div>
  );
}
