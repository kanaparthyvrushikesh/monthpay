import { useEffect, useRef, useState } from "react";
import { useBills, formatINR, daysUntil } from "@/features/bills/store";
import { useFinance } from "@/features/finance/store";
import { Send, Sparkles, Bot } from "lucide-react";

interface Msg { id: string; role: "user" | "ai"; text: string; }

const SUGGESTIONS = [
  "How much did I spend this month?",
  "Show my upcoming bills",
  "Can I save more this month?",
  "Analyze my subscriptions",
];

export default function Chat() {
  const { bills } = useBills();
  const { budgets, subs, goals } = useFinance();
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: "0", role: "ai", text: "Hey 👋 I'm your MonthPay AI. Ask me anything about your money." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const respond = (q: string): string => {
    const lower = q.toLowerCase();
    const totalSpent = bills.filter(b => b.status === "paid").reduce((s, b) => s + b.amount, 0);
    const totalDue = bills.filter(b => b.status === "active").reduce((s, b) => s + b.amount, 0);
    const subTotal = subs.reduce((s, x) => s + x.amount, 0);

    if (/(spent|spend|spending).*month|month.*spent/.test(lower))
      return `You've paid ${formatINR(totalSpent)} this month across ${bills.filter(b => b.status === "paid").length} bills. ${formatINR(totalDue)} is still pending.`;
    if (/upcoming|next bill|due/.test(lower)) {
      const next = [...bills].filter(b => b.status === "active").sort((a, b) => daysUntil(a.due_date) - daysUntil(b.due_date)).slice(0, 3);
      return next.length ? `Next up:\n${next.map(b => `• ${b.name} — ${formatINR(b.amount)} in ${Math.max(0, daysUntil(b.due_date))}d`).join("\n")}` : "No upcoming bills 🎉";
    }
    if (/save|saving/.test(lower)) {
      const overspent = budgets.filter(b => b.spent / b.limit > 0.85);
      return overspent.length
        ? `Yes — you're nearing limits in ${overspent.map(b => b.category).join(", ")}. Cutting 15% there saves ~${formatINR(overspent.reduce((s, b) => s + b.spent * 0.15, 0))}.`
        : `You're on track. Consider routing ${formatINR(2000)}/mo to your "${goals[0]?.name ?? "savings"}" goal.`;
    }
    if (/subscript|netflix|spotify/.test(lower))
      return `You have ${subs.length} subscriptions costing ${formatINR(subTotal)}/month (${formatINR(subTotal * 12)}/yr). Top: ${[...subs].sort((a, b) => b.amount - a.amount)[0]?.name}.`;
    if (/budget/.test(lower))
      return `Your budgets total ${formatINR(budgets.reduce((s, b) => s + b.limit, 0))}. ${budgets.filter(b => b.spent > b.limit).length} over limit, ${budgets.filter(b => b.spent / b.limit > 0.85).length} close to limit.`;
    if (/goal/.test(lower))
      return goals.length ? `You're tracking ${goals.length} goals. Closest: "${goals.sort((a, b) => b.saved / b.target - a.saved / a.target)[0].name}" at ${Math.round(goals[0].saved / goals[0].target * 100)}%.` : "No goals set yet.";
    return "I can analyze spending, bills, budgets, subscriptions, and goals. Try asking about any of those!";
  };

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text };
    setMsgs(m => [...m, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs(m => [...m, { id: crypto.randomUUID(), role: "ai", text: respond(text) }]);
      setTyping(false);
    }, 700 + Math.random() * 600);
  };

  return (
    <div className="flex min-h-screen flex-col px-5 pt-12 pb-32 animate-fade-in">
      <header className="flex items-center gap-3">
        <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl animate-ai-pulse" style={{ background: "var(--gradient-ai)" }}>
          <Bot className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AI Assistant</p>
          <h1 className="text-lg font-bold">MonthPay <span className="text-gradient">Intelligence</span></h1>
        </div>
      </header>

      <div className="mt-6 flex-1 space-y-3">
        {msgs.map(m => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
            <div className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${
              m.role === "user"
                ? "bg-primary text-primary-foreground rounded-br-md"
                : "surface-elevated rounded-bl-md"
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="surface-elevated flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "0ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "120ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "240ms" }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {msgs.length <= 1 && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} className="rounded-2xl surface p-3 text-left text-xs tap-scale gradient-border">
              <Sparkles className="mb-1 h-3 w-3 text-primary" />
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-24 mx-auto w-full max-w-md px-5">
        <form onSubmit={e => { e.preventDefault(); send(input); }} className="glass-strong flex items-center gap-2 rounded-full p-1.5 pl-4 shadow-[0_12px_40px_-12px_hsl(0_0%_0%/0.7)]">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about your money…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" disabled={!input.trim()} className="flex h-9 w-9 items-center justify-center rounded-full text-primary-foreground tap-scale disabled:opacity-50" style={{ background: "var(--gradient-ai)" }}>
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
