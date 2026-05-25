import { useFinance, xpForLevel } from "@/features/finance/store";
import { useBills } from "@/features/bills/store";
import { Trophy, Flame, Lock, Sparkles, Zap } from "lucide-react";

export default function Rewards() {
  const { xp, level, badges } = useFinance();
  const { streak } = useBills();
  const need = xpForLevel(level);
  const pct = Math.min(100, (xp % need) / need * 100);

  const challenges = [
    { id: "c1", label: "Pay 3 bills this week", reward: "+150 XP", progress: 66 },
    { id: "c2", label: "Stay under food budget", reward: "+200 XP", progress: 40 },
    { id: "c3", label: "Save ₹2,000 toward a goal", reward: "+300 XP", progress: 25 },
  ];

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Rewards</p>
        <h1 className="mt-1 text-2xl font-bold">Money mastery</h1>
      </header>

      {/* Hero level card */}
      <section className="relative mt-6 overflow-hidden rounded-[28px] p-6 noise" style={{ background: "var(--gradient-balance)", boxShadow: "var(--shadow-glow-strong)" }}>
        <div aria-hidden className="absolute -inset-1/2 opacity-50 animate-mesh-spin" style={{ background: "var(--gradient-mesh)" }} />
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl glass-strong">
              <Trophy className="h-9 w-9 text-warning" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-primary-foreground" style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow)" }}>
              {level}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-wider text-foreground/80">Level {level} · Saver</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{xp} XP</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/40">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--gradient-ai)", transition: "width .9s" }} />
            </div>
            <p className="mt-1.5 text-[10px] text-foreground/70">{Math.round(need - (xp % need))} XP to level {level + 1}</p>
          </div>
        </div>
      </section>

      {/* Score tiles */}
      <section className="mt-5 grid grid-cols-3 gap-3">
        <ScoreTile icon={<Flame className="h-4 w-4 text-warning" />} label="Streak" value={`${streak}d`} />
        <ScoreTile icon={<Zap className="h-4 w-4 text-primary" />} label="Discipline" value="84" />
        <ScoreTile icon={<Sparkles className="h-4 w-4 text-success" />} label="Health" value="91" />
      </section>

      {/* Challenges */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold">Weekly challenges</h2>
        <div className="mt-3 space-y-2.5">
          {challenges.map((c, i) => (
            <div key={c.id} className="rounded-2xl surface p-4 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{c.label}</p>
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">{c.reward}</span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full" style={{ width: `${c.progress}%`, background: "var(--gradient-ai)", transition: "width .9s" }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Badges */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold">Badges</h2>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {badges.map((b, i) => (
            <div key={b.id} className={`relative flex flex-col items-center gap-1.5 rounded-2xl p-4 text-center animate-fade-in ${b.unlocked ? "surface-elevated" : "surface opacity-60"}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="text-2xl">{b.unlocked ? b.emoji : <Lock className="h-5 w-5 text-muted-foreground" />}</div>
              <p className="text-[10px] font-medium">{b.label}</p>
              {b.unlocked && <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-success shadow-[0_0_10px_hsl(var(--success))]" />}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ScoreTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl surface-elevated p-3">
      <div className="flex items-center gap-1.5">{icon}<span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span></div>
      <p className="mt-2 text-lg font-bold tabular-nums">{value}</p>
    </div>
  );
}
