import { useState } from "react";
import { formatINR } from "@/features/bills/store";
import { Plus, ArrowUpRight, ArrowDownLeft, Users } from "lucide-react";

const GROUPS = [
  { id: "g1", name: "Goa Trip", members: ["A", "R", "S", "K"], total: 24800, balance: 2150, color: "from-[hsl(212_100%_60%)] to-[hsl(265_90%_60%)]" },
  { id: "g2", name: "Apartment 4B", members: ["A", "M", "P"], total: 18450, balance: -640, color: "from-[hsl(190_95%_55%)] to-[hsl(212_100%_60%)]" },
  { id: "g3", name: "Weekend Brunch", members: ["A", "S"], total: 1860, balance: 930, color: "from-[hsl(265_90%_60%)] to-[hsl(0_75%_62%)]" },
];

const ACTIVITY = [
  { who: "Riya", what: "paid for Dinner", amt: 2400, dir: "in" as const, when: "2h ago" },
  { who: "You", what: "paid for Cab", amt: 380, dir: "out" as const, when: "Yesterday" },
  { who: "Sahil", what: "settled up", amt: 1200, dir: "in" as const, when: "2 days ago" },
];

export default function Split() {
  const [active, setActive] = useState("g1");

  return (
    <div className="px-5 pt-12 pb-6 animate-fade-in">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Splits</p>
          <h1 className="mt-1 text-2xl font-bold">Shared expenses</h1>
        </div>
        <button className="flex h-10 w-10 items-center justify-center rounded-2xl text-primary-foreground tap-scale" style={{ background: "var(--gradient-ai)" }}>
          <Plus className="h-5 w-5" />
        </button>
      </header>

      {/* Net balance hero */}
      <section className="mt-6 rounded-3xl glass gradient-border p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">You are owed</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-success">{formatINR(2440)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl surface p-3">
            <p className="text-muted-foreground">Owed to you</p>
            <p className="mt-1 text-sm font-semibold text-success tabular-nums">{formatINR(3080)}</p>
          </div>
          <div className="rounded-2xl surface p-3">
            <p className="text-muted-foreground">You owe</p>
            <p className="mt-1 text-sm font-semibold text-destructive tabular-nums">{formatINR(640)}</p>
          </div>
        </div>
      </section>

      {/* Group cards horizontal */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Your groups</h2>
          <span className="text-[11px] text-muted-foreground">{GROUPS.length}</span>
        </div>
        <div className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GROUPS.map(g => (
            <button
              key={g.id}
              onClick={() => setActive(g.id)}
              className={`relative w-56 shrink-0 overflow-hidden rounded-3xl p-4 text-left tap-scale transition-all ${
                active === g.id ? "scale-100" : "scale-[0.97] opacity-90"
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${g.color} opacity-90`} />
              <div aria-hidden className="absolute inset-0 noise" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <Users className="h-4 w-4 text-white/90" />
                  <span className="text-[10px] uppercase tracking-wider text-white/70">{g.members.length} ppl</span>
                </div>
                <p className="mt-6 text-base font-semibold text-white">{g.name}</p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-white/70">Total {formatINR(g.total)}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {g.members.map((m, i) => (
                      <div key={i} className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-black/30 text-[10px] font-semibold text-white backdrop-blur">
                        {m}
                      </div>
                    ))}
                  </div>
                  <span className={`text-xs font-bold tabular-nums ${g.balance >= 0 ? "text-white" : "text-white/80"}`}>
                    {g.balance >= 0 ? "+" : ""}{formatINR(g.balance)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Activity timeline */}
      <section className="mt-6">
        <h2 className="text-sm font-semibold">Activity</h2>
        <div className="mt-3 space-y-2">
          {ACTIVITY.map((a, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl surface p-3.5">
              <div className={`flex h-9 w-9 items-center justify-center rounded-2xl ${a.dir === "in" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                {a.dir === "in" ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium"><span className="font-semibold">{a.who}</span> {a.what}</p>
                <p className="text-[11px] text-muted-foreground">{a.when}</p>
              </div>
              <p className={`text-sm font-bold tabular-nums ${a.dir === "in" ? "text-success" : "text-destructive"}`}>
                {a.dir === "in" ? "+" : "-"}{formatINR(a.amt)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}