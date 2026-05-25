import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type LoanType = "Bike" | "Personal" | "Home" | "Education" | "Credit Card" | "Consumer";

export interface Emi {
  id: string;
  lender: string;
  logo: string;          // single char or emoji
  color: string;         // hsl triplet, e.g. "212 100% 60%"
  type: LoanType;
  amount: number;        // monthly EMI
  due_date: string;      // ISO of NEXT due
  tenure_total: number;  // months
  tenure_paid: number;   // months already paid
  principal: number;     // total loan
  status: "active" | "closed";
}

const KEY = "monthpay.emi.v1";

const todayPlus = (d: number) => {
  const x = new Date(); x.setDate(x.getDate() + d); x.setHours(0,0,0,0);
  return x.toISOString();
};

const SEED: Emi[] = [
  { id: "e1", lender: "HDFC Bank", logo: "H", color: "212 100% 60%", type: "Bike", amount: 4200, due_date: todayPlus(2), tenure_total: 24, tenure_paid: 16, principal: 92000, status: "active" },
  { id: "e2", lender: "Bajaj Finserv", logo: "B", color: "265 90% 60%", type: "Personal", amount: 8900, due_date: todayPlus(6), tenure_total: 36, tenure_paid: 12, principal: 250000, status: "active" },
  { id: "e3", lender: "SBI", logo: "S", color: "190 95% 55%", type: "Home", amount: 24500, due_date: todayPlus(-1), tenure_total: 240, tenure_paid: 48, principal: 3400000, status: "active" },
  { id: "e4", lender: "Axis Edu", logo: "A", color: "42 90% 60%", type: "Education", amount: 6200, due_date: todayPlus(14), tenure_total: 60, tenure_paid: 22, principal: 280000, status: "active" },
  { id: "e5", lender: "HDFC Card", logo: "C", color: "0 75% 62%", type: "Credit Card", amount: 3500, due_date: todayPlus(9), tenure_total: 6, tenure_paid: 3, principal: 18000, status: "active" },
];

interface State {
  emis: Emi[];
  addEmi: (e: Omit<Emi, "id" | "status">) => void;
  removeEmi: (id: string) => void;
  markEmiPaid: (id: string) => void;
}

const Ctx = createContext<State | null>(null);

export function EmiProvider({ children }: { children: ReactNode }) {
  const [emis, setEmis] = useState<Emi[]>(() => {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {}
    return SEED;
  });

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(emis)); }, [emis]);

  const addEmi = useCallback((e: Omit<Emi, "id" | "status">) =>
    setEmis(p => [{ ...e, id: crypto.randomUUID(), status: "active" }, ...p]), []);
  const removeEmi = useCallback((id: string) =>
    setEmis(p => p.filter(x => x.id !== id)), []);
  const markEmiPaid = useCallback((id: string) => setEmis(p => p.map(e => {
    if (e.id !== id) return e;
    const paid = Math.min(e.tenure_total, e.tenure_paid + 1);
    const nd = new Date(e.due_date); nd.setMonth(nd.getMonth() + 1);
    return { ...e, tenure_paid: paid, due_date: nd.toISOString(), status: paid >= e.tenure_total ? "closed" : "active" };
  })), []);

  const value = useMemo<State>(() => ({ emis, addEmi, removeEmi, markEmiPaid }),
    [emis, addEmi, removeEmi, markEmiPaid]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEmis() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEmis must be inside EmiProvider");
  return c;
}

export const emiDaysUntil = (iso: string) => {
  const d = new Date(iso); d.setHours(0,0,0,0);
  const t = new Date(); t.setHours(0,0,0,0);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
};