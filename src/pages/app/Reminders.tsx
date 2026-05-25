import { useEffect, useMemo, useState } from "react";
import { useBills, daysUntil, formatINR } from "@/features/bills/store";
import { CategoryIcon } from "@/components/monthpay/CategoryIcon";
import { Bell, Clock, AlarmClock, LayoutGrid, ListOrdered, Check, Globe, Rows3, Rows2, Share2, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import jsPDF from "jspdf";

const buckets = [
  {
    key: 3,
    label: "3 days before",
    tone: "Friendly",
    description: "Gentle heads-up so you can plan ahead",
    Icon: Bell,
    color: "text-primary",
    bg: "bg-primary/10",
    pill: "bg-primary/15 text-primary",
    message: "Coming up in 3 days — no rush",
  },
  {
    key: 1,
    label: "1 day before",
    tone: "Reminder",
    description: "Clear nudge the day before",
    Icon: Clock,
    color: "text-warning",
    bg: "bg-warning/10",
    pill: "bg-warning/15 text-warning",
    message: "Due tomorrow — be ready",
  },
  {
    key: 0,
    label: "On due date",
    tone: "Urgent",
    description: "Final alert to keep your streak alive",
    Icon: AlarmClock,
    color: "text-destructive",
    bg: "bg-destructive/10",
    pill: "bg-destructive/15 text-destructive",
    message: "Pay today to keep your streak",
  },
] as const;

type Bucket = (typeof buckets)[number];

const TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
];

const guessTz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; }
};

function fireDateLabel(dueIso: string, offset: number, tz: string) {
  const d = new Date(dueIso);
  d.setDate(d.getDate() - offset);
  d.setHours(9, 0, 0, 0);
  return d.toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz,
  });
}

const PREFS_KEY = "monthpay.reminders.prefs.v1";

export default function Reminders() {
  const { bills, markPaid, markUnpaid } = useBills();
  const { toast } = useToast();
  const [mode, setMode] = useState<"today" | "all">("today");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [tz, setTz] = useState<string>(guessTz());
  const [toneFilter, setToneFilter] = useState<"All" | Bucket["tone"]>("All");
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  // Load saved prefs
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.density) setDensity(p.density);
        if (p.tz) setTz(p.tz);
        if (p.toneFilter) setToneFilter(p.toneFilter);
      }
    } catch {}
    setPrefsLoaded(true);
  }, []);

  // Persist prefs
  useEffect(() => {
    if (!prefsLoaded) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ density, tz, toneFilter }));
    } catch {}
  }, [density, tz, toneFilter, prefsLoaded]);

  const grouped = useMemo(() => {
    const active = bills.filter(b => b.status === "active" && b.reminder_enabled);
    return buckets.map(b => ({
      ...b,
      items: active.filter(x => daysUntil(x.due_date) === b.key),
    }));
  }, [bills]);

  const timeline = useMemo(() => {
    const active = bills.filter(b => b.status === "active" && b.reminder_enabled);
    const events: { id: string; bill: typeof active[number]; bucket: Bucket; fireAt: number }[] = [];
    for (const bill of active) {
      const due = new Date(bill.due_date);
      for (const b of buckets) {
        const fire = new Date(due);
        fire.setDate(fire.getDate() - b.key);
        fire.setHours(9, 0, 0, 0);
        events.push({ id: `${bill.id}-${b.key}`, bill, bucket: b, fireAt: fire.getTime() });
      }
    }
    const filtered = toneFilter === "All" ? events : events.filter(e => e.bucket.tone === toneFilter);
    return filtered.sort((a, b) => a.fireAt - b.fireAt);
  }, [bills, toneFilter]);

  const now = Date.now();

  const handleMarkPaid = (billId: string, name: string) => {
    markPaid(billId);
    toast({
      title: "Marked as paid",
      description: `${name} — timeline updated`,
      action: (
        <ToastAction altText="Undo" onClick={() => markUnpaid(billId)}>
          Undo
        </ToastAction>
      ),
    });
  };

  const buildPdfBlob = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 40;
    let y = margin;
    doc.setFont("helvetica", "bold"); doc.setFontSize(18);
    doc.text("MonthPay — Reminders Summary", margin, y); y += 22;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Timezone: ${tz} • Generated ${new Date().toLocaleString(undefined, { timeZone: tz })}`, margin, y);
    y += 20;
    doc.setTextColor(20);
    doc.setFont("helvetica", "bold"); doc.setFontSize(11);
    doc.text("Date", margin, y);
    doc.text("Bill", margin + 170, y);
    doc.text("Amount", margin + 340, y);
    doc.text("Tone", margin + 430, y);
    y += 6;
    doc.setDrawColor(200); doc.line(margin, y, 555, y); y += 14;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    if (timeline.length === 0) {
      doc.setTextColor(120);
      doc.text("No reminders scheduled.", margin, y);
    } else {
      timeline.forEach(ev => {
        if (y > 800) { doc.addPage(); y = margin; }
        doc.setTextColor(20);
        doc.text(fireDateLabel(ev.bill.due_date, ev.bucket.key, tz), margin, y);
        doc.text(ev.bill.name.slice(0, 28), margin + 170, y);
        doc.text(formatINR(ev.bill.amount), margin + 340, y);
        doc.text(ev.bucket.tone, margin + 430, y);
        y += 16;
      });
    }
    return doc.output("blob");
  };

  const fileName = `monthpay-reminders-${new Date().toISOString().slice(0, 10)}.pdf`;

  const handleSharePdf = async () => {
    const blob = buildPdfBlob();
    const file = new File([blob], fileName, { type: "application/pdf" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare && nav.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: "MonthPay Reminders",
          text: "My upcoming bill reminders",
        });
        return;
      } catch (e: unknown) {
        if ((e as { name?: string })?.name === "AbortError") return;
      }
    }
    // Fallback: download
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = fileName; a.click();
    URL.revokeObjectURL(url);
    toast({ title: "PDF downloaded", description: "Sharing isn't supported here — file saved instead" });
  };

  const icsDate = (ms: number) => {
    const d = new Date(ms);
    const pad = (n: number) => String(n).padStart(2, "0");
    return (
      d.getUTCFullYear().toString() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) + "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) + "Z"
    );
  };

  const handleExportIcs = () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//MonthPay//Reminders//EN",
      "CALSCALE:GREGORIAN",
    ];
    timeline.forEach(ev => {
      const start = ev.fireAt;
      const end = start + 30 * 60 * 1000;
      lines.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}@monthpay`,
        `DTSTAMP:${icsDate(Date.now())}`,
        `DTSTART:${icsDate(start)}`,
        `DTEND:${icsDate(end)}`,
        `SUMMARY:${ev.bucket.tone}: ${ev.bill.name} — ${formatINR(ev.bill.amount)}`,
        `DESCRIPTION:${ev.bucket.message}`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${ev.bill.name} reminder`,
        "TRIGGER:-PT0M",
        "END:VALARM",
        "END:VEVENT",
      );
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monthpay-reminders-${new Date().toISOString().slice(0, 10)}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Calendar file ready", description: "Import into Google Calendar to add events" });
  };

  const compact = density === "compact";

  return (
    <div className="px-5 pt-12 animate-fade-in">
      <h1 className="text-2xl font-bold">Reminder simulator</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Preview every notification — by tone, or in chronological order.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={handleSharePdf} size="sm" variant="secondary" className="gap-1.5">
          <Share2 className="h-3.5 w-3.5" /> Share PDF
        </Button>
        <Button onClick={handleExportIcs} size="sm" variant="secondary" className="gap-1.5">
          <CalendarPlus className="h-3.5 w-3.5" /> Add to Calendar
        </Button>
        <div className="flex items-center gap-1.5 rounded-xl surface-high px-2 py-1.5">
          <Globe className="h-3.5 w-3.5 text-muted-foreground" />
          <select
            value={tz}
            onChange={(e) => setTz(e.target.value)}
            className="bg-transparent text-xs font-medium outline-none"
          >
            {!TIMEZONES.includes(tz) && <option value={tz}>{tz}</option>}
            {TIMEZONES.map(z => <option key={z} value={z} className="bg-background">{z}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl surface-high p-1">
        {([
          { id: "today", label: "By tone", Icon: LayoutGrid },
          { id: "all", label: "All events", Icon: ListOrdered },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold tap-scale transition-colors ${
              mode === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            <t.Icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {mode === "today" ? (
      <div className="mt-5 space-y-5 animate-fade-in">
        {grouped.map(({ key, label, tone, description, Icon, color, bg, pill, message, items }) => (
          <section key={key} className="rounded-3xl surface-elevated p-5">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${bg}`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{label}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${pill}`}>
                    {tone}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p>
              </div>
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {items.length}
              </span>
            </div>
            <div className="mt-4 space-y-2">
              {items.length === 0 ? (
                <p className="rounded-2xl surface p-3 text-center text-xs text-muted-foreground">
                  No notifications
                </p>
              ) : (
                items.map(b => (
                  <div key={b.id} className="flex items-center gap-3 rounded-2xl surface p-3">
                    <CategoryIcon category={b.category} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">{b.name}</p>
                        <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${pill}`}>
                          {tone}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{message}</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">{formatINR(b.amount)}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        ))}
      </div>
      ) : (
        <div className="mt-5 animate-fade-in">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl surface-high p-1">
              {(["All", "Friendly", "Reminder", "Urgent"] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setToneFilter(t)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold tap-scale transition-colors ${
                    toneFilter === t ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-1 rounded-xl surface-high p-1">
              <button
                onClick={() => setDensity("comfortable")}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold tap-scale transition-colors ${
                  density === "comfortable" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
                aria-label="Comfortable density"
              >
                <Rows3 className="h-3 w-3" /> Cozy
              </button>
              <button
                onClick={() => setDensity("compact")}
                className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold tap-scale transition-colors ${
                  density === "compact" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
                aria-label="Compact density"
              >
                <Rows2 className="h-3 w-3" /> Compact
              </button>
            </div>
          </div>
          {timeline.length === 0 ? (
            <div className="rounded-3xl surface-elevated p-10 text-center">
              <p className="text-sm text-muted-foreground">No reminders scheduled</p>
            </div>
          ) : (
            <ol className={`relative border-l border-border pl-5 ${compact ? "space-y-1.5" : "space-y-3"}`}>
              {timeline.map(ev => {
                const past = ev.fireAt < now - 86400000;
                const today = Math.abs(ev.fireAt - now) < 86400000;
                return (
                  <li key={ev.id} className="relative animate-fade-in">
                    <span
                      className={`absolute -left-[27px] ${compact ? "top-3 h-2.5 w-2.5" : "top-4 h-3 w-3"} rounded-full ring-4 ring-background ${
                        today ? "bg-primary glow-primary" : past ? "bg-muted-foreground/40" : ev.bucket.bg.replace("/10", "")
                      }`}
                    />
                    <div className={`rounded-2xl surface-elevated ${compact ? "p-2.5" : "p-4"} ${past ? "opacity-60" : ""} ${today ? "ring-1 ring-primary/30" : ""}`}>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${ev.bucket.pill}`}>
                          {ev.bucket.tone}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {fireDateLabel(ev.bill.due_date, ev.bucket.key, tz)}
                        </span>
                        {today && (
                          <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Now
                          </span>
                        )}
                      </div>
                      <div className={`flex items-center gap-3 ${compact ? "mt-2" : "mt-3"}`}>
                        {!compact && <CategoryIcon category={ev.bill.category} />}
                        <div className="min-w-0 flex-1">
                          <p className={`truncate font-semibold ${compact ? "text-xs" : "text-sm"}`}>{ev.bill.name}</p>
                          {!compact && <p className="text-[11px] text-muted-foreground">{ev.bucket.message}</p>}
                        </div>
                        <p className={`font-semibold tabular-nums ${compact ? "text-xs" : "text-sm"}`}>{formatINR(ev.bill.amount)}</p>
                        <button
                          onClick={() => handleMarkPaid(ev.bill.id, ev.bill.name)}
                          className="flex items-center gap-1 rounded-lg bg-success/15 px-2 py-1 text-[10px] font-semibold text-success tap-scale hover:bg-success/25"
                        >
                          <Check className="h-3 w-3" /> Paid
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}