import { useMemo } from "react";
import { useBills, formatINR } from "@/features/bills/store";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

const SPARK = [
  { d: "Mon", v: 320 },
  { d: "Tue", v: 580 },
  { d: "Wed", v: 240 },
  { d: "Thu", v: 760 },
  { d: "Fri", v: 920 },
  { d: "Sat", v: 1280 },
  { d: "Sun", v: 640 },
];

const PIE_COLORS = ["hsl(212 100% 60%)", "hsl(265 90% 60%)", "hsl(190 95% 55%)", "hsl(42 90% 60%)", "hsl(152 60% 52%)", "hsl(0 75% 62%)"];

export default function Analytics() {
  const { bills } = useBills();

  const { byCategory, total, paid } = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of bills) map.set(b.category, (map.get(b.category) || 0) + b.amount);
    return {
      byCategory: Array.from(map, ([name, value]) => ({ name, value })),
      total: bills.reduce((s, b) => s + b.amount, 0),
      paid: bills.filter(b => b.status === "paid").reduce((s, b) => s + b.amount, 0),
    };
  }, [bills]);

  const change = 12; // demo trend

  return (
    <div className="px-5 pt-12 pb-6 animate-fade-in">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Analytics</p>
          <h1 className="mt-1 text-2xl font-bold">This month</h1>
        </div>
        <div className="flex items-center gap-1 rounded-full surface-high px-2.5 py-1 text-[11px] text-success">
          <TrendingUp className="h-3 w-3" /> +{change}%
        </div>
      </header>

      {/* Hero spend trend */}
      <section
        className="relative mt-6 overflow-hidden rounded-3xl glass gradient-border p-5"
      >
        <div className="flex items-baseline justify-between">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Total tracked</p>
          <p className="text-[10px] text-muted-foreground">Last 7 days</p>
        </div>
        <p className="mt-1 text-3xl font-bold tabular-nums">{formatINR(total)}</p>
        <div className="mt-3 h-32 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={SPARK}>
              <defs>
                <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="hsl(212 100% 60%)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="hsl(212 100% 60%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke="hsl(212 100% 60%)" strokeWidth={2.5} fill="url(#g1)" />
              <XAxis dataKey="d" axisLine={false} tickLine={false} tick={{ fill: "hsl(240 5% 60%)", fontSize: 10 }} />
              <Tooltip
                cursor={{ stroke: "hsl(212 100% 60% / 0.3)", strokeWidth: 1 }}
                contentStyle={{ background: "hsl(240 6% 10%)", border: "1px solid hsl(240 6% 16%)", borderRadius: 12, fontSize: 12 }}
                labelStyle={{ color: "hsl(240 5% 60%)" }}
                formatter={(v: number) => [formatINR(v), "Spent"]}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Category breakdown */}
      <section className="mt-5 rounded-3xl surface-elevated p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">By category</h2>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{byCategory.length} groups</span>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="h-32 w-32 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" innerRadius={36} outerRadius={56} paddingAngle={3} stroke="none">
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {byCategory.slice(0, 5).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground">{c.name}</span>
                </div>
                <span className="font-semibold tabular-nums">{formatINR(c.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Monthly bars */}
      <section className="mt-5 rounded-3xl surface-elevated p-5">
        <h2 className="text-sm font-semibold">6-month trend</h2>
        <div className="mt-3 h-36 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { m: "Dec", v: 18200 },
              { m: "Jan", v: 21400 },
              { m: "Feb", v: 19800 },
              { m: "Mar", v: 24100 },
              { m: "Apr", v: 22600 },
              { m: "May", v: total },
            ]}>
              <CartesianGrid stroke="hsl(240 6% 16%)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="m" axisLine={false} tickLine={false} tick={{ fill: "hsl(240 5% 60%)", fontSize: 10 }} />
              <Tooltip
                cursor={{ fill: "hsl(212 100% 60% / 0.08)" }}
                contentStyle={{ background: "hsl(240 6% 10%)", border: "1px solid hsl(240 6% 16%)", borderRadius: 12, fontSize: 12 }}
                formatter={(v: number) => [formatINR(v), "Spend"]}
              />
              <Bar dataKey="v" radius={[8, 8, 0, 0]}>
                {[0,1,2,3,4,5].map(i => (
                  <Cell key={i} fill={i === 5 ? "hsl(212 100% 60%)" : "hsl(240 6% 22%)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl surface p-4">
          <Activity className="h-4 w-4 text-primary" />
          <p className="mt-2 text-xs text-muted-foreground">Paid this cycle</p>
          <p className="mt-1 text-base font-semibold tabular-nums">{formatINR(paid)}</p>
        </div>
        <div className="rounded-2xl surface p-4">
          <TrendingDown className="h-4 w-4 text-success" />
          <p className="mt-2 text-xs text-muted-foreground">Avg / day</p>
          <p className="mt-1 text-base font-semibold tabular-nums">{formatINR(Math.round(total / 30))}</p>
        </div>
      </section>
    </div>
  );
}