import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Bill } from "./types";

const STORAGE_KEY = "monthpay.bills.v1";
const STREAK_KEY = "monthpay.streak.v1";

function todayPlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

const SEED: Bill[] = [
  { id: "1", name: "Netflix", amount: 649, due_date: todayPlus(0), repeat_type: "monthly", category: "Subscription", reminder_enabled: true, status: "active" },
  { id: "2", name: "Apartment Rent", amount: 18500, due_date: todayPlus(1), repeat_type: "monthly", category: "Rent", reminder_enabled: true, status: "active" },
  { id: "3", name: "Airtel Fiber", amount: 999, due_date: todayPlus(3), repeat_type: "monthly", category: "WiFi", reminder_enabled: true, status: "active" },
  { id: "4", name: "Electricity", amount: 1240, due_date: todayPlus(7), repeat_type: "monthly", category: "Electricity", reminder_enabled: true, status: "active" },
  { id: "5", name: "Jio Postpaid", amount: 399, due_date: todayPlus(12), repeat_type: "monthly", category: "Mobile", reminder_enabled: false, status: "active" },
  { id: "6", name: "Spotify", amount: 119, due_date: todayPlus(-3), repeat_type: "monthly", category: "Subscription", reminder_enabled: true, status: "paid", paid_at: todayPlus(-3) },
  { id: "7", name: "Bike EMI", amount: 4200, due_date: todayPlus(-10), repeat_type: "monthly", category: "EMI", reminder_enabled: true, status: "paid", paid_at: todayPlus(-10) },
];

interface Ctx {
  bills: Bill[];
  streak: number;
  addBill: (b: Omit<Bill, "id" | "status">) => void;
  updateBill: (id: string, patch: Partial<Bill>) => void;
  deleteBill: (id: string) => Bill | undefined;
  restoreBill: (b: Bill) => void;
  markPaid: (id: string) => void;
  markUnpaid: (id: string) => void;
}

const BillsCtx = createContext<Ctx | null>(null);

export function BillsProvider({ children }: { children: ReactNode }) {
  const [bills, setBills] = useState<Bill[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return SEED;
  });
  const [streak, setStreak] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (raw) return parseInt(raw);
    } catch {}
    return 5;
  });

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem(STREAK_KEY, String(streak)); }, [streak]);

  const addBill = useCallback((b: Omit<Bill, "id" | "status">) => {
    setBills(prev => [{ ...b, id: crypto.randomUUID(), status: "active" }, ...prev]);
  }, []);
  const updateBill = useCallback((id: string, patch: Partial<Bill>) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, ...patch } : b));
  }, []);
  const removedRef = useRef<Bill | undefined>();
  const deleteBill = useCallback((id: string) => {
    let removed: Bill | undefined;
    setBills(prev => {
      removed = prev.find(b => b.id === id);
      return prev.filter(b => b.id !== id);
    });
    removedRef.current = removed;
    return removed;
  }, []);
  const restoreBill = useCallback((b: Bill) => {
    setBills(prev => prev.some(x => x.id === b.id) ? prev : [b, ...prev]);
  }, []);
  const markPaid = useCallback((id: string) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, status: "paid" as const, paid_at: new Date().toISOString() } : b));
    setStreak(s => s + 1);
  }, []);
  const markUnpaid = useCallback((id: string) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, status: "active" as const, paid_at: undefined } : b));
    setStreak(s => Math.max(0, s - 1));
  }, []);

  const value = useMemo<Ctx>(() => ({
    bills, streak, addBill, updateBill, deleteBill, restoreBill, markPaid, markUnpaid
  }), [bills, streak, addBill, updateBill, deleteBill, restoreBill, markPaid, markUnpaid]);

  return <BillsCtx.Provider value={value}>{children}</BillsCtx.Provider>;
}

export function useBills() {
  const ctx = useContext(BillsCtx);
  if (!ctx) throw new Error("useBills must be used within BillsProvider");
  return ctx;
}

export function daysUntil(iso: string): number {
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

export function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}