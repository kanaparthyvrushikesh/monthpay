import { useMemo, useState } from "react";
import { useBills, daysUntil, formatINR } from "@/features/bills/store";
import { useFinance } from "@/features/finance/store";
import { useEmis } from "@/features/emi/store";
import { ChevronLeft, ChevronRight, Wallet } from "lucide-react";

type Ev = { id: string; date: Date; label: string; amount: number; kind: "bill" | "emi" | "sub" | "salary"; color: string };

const KIND_META: Record<Ev["kind"], { color: string; label: string }> = {
  bill:   { color: "212 100% 60%", label: "Bill" },
  emi:    { color: "0 75% 62%",    label: "EMI" },
  sub:    { color: "265 90% 60%",  label: "Sub" },
  salary: { color: "152 60% 52%",  label: "Salary" },
};

export default function Calendar() {
  const { bills } = useBills();
  const { subs } = useFinance();
  const { emis } = useEmis();
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });

  const events: Ev[] = useMemo(() => {
    const ev: Ev[] = [];
    bills.filter(b => b.status === "active").forEach(b =>
      ev.push({ id: `b-${b.id}`, date: new Date(b.due_date), label: b.name, amount: b.amount, kind: "bill", color: KIND_META.bill.color }));
    emis.filter(e => e.status === "active").forEach(e =>
      ev.push({ id: `e-${e.id}`, date: new Date(e.due_date), label: `${e.lender} EMI`, amount: e.amount, kind: "emi", color: e.color }));
    subs.forEach(s =>
      ev.push({ id: `s-${s.id}`, date: new Date(s.renews_on), label: s.name, amount: s.amount, kind: "sub", color: s.color }));
    // Salary first of month
    const sal = new Date(cursor); sal.setDate(1);
    ev.push({ id: "sal", date: sal, label: "Salary", amount: 120000, kind: "salary", color: KIND_META.salary.color });
    return ev;
  }, [bills, emis, subs, cursor]);

  const month = cursor.getMonth();
  const year = cursor.getFullYear();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = first.getDay();

  const eventsByDay = useMemo(() => {
    const map = new Map<number, Ev[]>();
    events.forEach(e => {
      if (e.date.getMonth() === month && e.date.getFullYear() === year) {
        const d = e.date.getDate();
        if (!map.has(d)) map.set(d, []);
        map.get(d)!.push(e);
      }
    });
    return map;
  }, [events, month, year]);

  const [selectedDay, setSelectedDay] = useState<number | null>(new Date().getDate());
  const selectedEvents = selectedDay ? eventsByDay.get(selectedDay) ?? [] : [];
  const monthOutflow = events
    .filter(e => e.date.getMonth() === month && e.date.getFullYear() === year && e.kind !== "salary")
    .reduce((s, e) => s + e.amount, 0);

  const today = new Date();
  const isCurMonth = today.getMonth() === month && today.getFullYear() === year;

  return (
    <div className="px-5 pt-12 pb-8 animate-fade-in">
      <h1 className="text-2xl font-bold">Financial calendar</h1>
      <p className="mt-1 text-sm text-muted-foreground">All your money dates in one view.</p>

      <section className="mt-5 rounded-3xl surface-elevated p-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setCursor(c => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl surface tap-scale">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="text-sm font-semibold">
            {cursor.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </p>
          <button onClick={() => setCursor(c => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-xl surface tap-scale">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {["S","M","T","W","T","F","S"].map((d, i) => (
            <div key={i} className="text-[10px] uppercase tracking-wider text-muted-foreground">{d}</div>
          ))}
          {Array.from({ length: startWeekday }).map((_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const d = i + 1;
            const evs = eventsByDay.get(d) ?? [];
            const isToday = isCurMonth && today.getDate() === d;
            const isSel = selectedDay === d;
            return (
              <button key={d} onClick={() => setSelectedDay(d)}
                className={`relative aspect-square rounded-lg p-1 text-xs tap-scale transition-all ${
                  isSel ? "bg-primary text-primary-foreground" : isToday ? "ring-1 ring-primary" : "hover:surface"
                }`}>
                <span className="tabular-nums">{d}</span>
                {evs.length > 0 && (
                  <div className="absolute inset-x-1 bottom-1 flex justify-center gap-0.5">
                    {evs.slice(0, 3).map((e, idx) => (
                      <span key={idx} className="h-1 w-1 rounded-full"
                        style={{ background: `hsl(${e.color})` }} />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          {(Object.entries(KIND_META) as [Ev["kind"], typeof KIND_META["bill"]][]).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ background: `hsl(${v.color})` }} /> {v.label}
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-destructive/10 px-2 py-1 text-[10px] font-semibold text-destructive">
            <Wallet className="h-3 w-3" /> {formatINR(monthOutflow)}
          </span>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-sm font-semibold">
          {selectedDay ? `${cursor.toLocaleString(undefined, { month: "short" })} ${selectedDay}` : "Pick a date"}
        </h2>
        <div className="mt-3 space-y-2">
          {selectedEvents.length === 0 ? (
            <div className="rounded-2xl surface p-6 text-center text-xs text-muted-foreground">
              Nothing scheduled
            </div>
          ) : selectedEvents.map(e => (
            <div key={e.id} className="flex items-center gap-3 rounded-2xl surface p-3 animate-fade-in">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${e.color})` }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{e.label}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{KIND_META[e.kind].label}</p>
              </div>
              <p className={`text-sm font-bold tabular-nums ${e.kind === "salary" ? "text-success" : ""}`}>
                {e.kind === "salary" ? "+" : "-"}{formatINR(e.amount)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}