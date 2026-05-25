import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface Budget { id: string; category: string; limit: number; spent: number; }
export interface Goal { id: string; name: string; target: number; saved: number; deadline: string; emoji: string; }
export interface Subscription { id: string; name: string; amount: number; renews_on: string; logo: string; color: string; }
export interface Badge { id: string; label: string; emoji: string; unlocked: boolean; }

interface FinanceState {
  budgets: Budget[];
  goals: Goal[];
  subs: Subscription[];
  xp: number;
  level: number;
  badges: Badge[];
  addBudget: (b: Omit<Budget, "id">) => void;
  updateBudget: (id: string, patch: Partial<Budget>) => void;
  removeBudget: (id: string) => void;
  addGoal: (g: Omit<Goal, "id">) => void;
  contributeGoal: (id: string, amount: number) => void;
  removeGoal: (id: string) => void;
  addSub: (s: Omit<Subscription, "id">) => void;
  removeSub: (id: string) => void;
  awardXp: (amount: number) => { leveledUp: boolean; newLevel: number };
  unlockBadge: (id: string) => boolean;
}

const KEY = "monthpay.finance.v1";

const SEED = {
  budgets: [
    { id: "b1", category: "Food", limit: 6000, spent: 4280 },
    { id: "b2", category: "Shopping", limit: 4000, spent: 1620 },
    { id: "b3", category: "Travel", limit: 3000, spent: 2950 },
    { id: "b4", category: "Entertainment", limit: 2000, spent: 1240 },
    { id: "b5", category: "Health", limit: 1500, spent: 320 },
  ] as Budget[],
  goals: [
    { id: "g1", name: "MacBook Pro", target: 180000, saved: 62000, deadline: "2026-12-01", emoji: "💻" },
    { id: "g2", name: "Goa Trip", target: 25000, saved: 18500, deadline: "2026-08-15", emoji: "🏝️" },
    { id: "g3", name: "Emergency Fund", target: 100000, saved: 41000, deadline: "2027-01-01", emoji: "🛡️" },
  ] as Goal[],
  subs: [
    { id: "s1", name: "Netflix", amount: 649, renews_on: "2026-05-18", logo: "N", color: "0 75% 55%" },
    { id: "s2", name: "Spotify", amount: 119, renews_on: "2026-05-22", logo: "♪", color: "152 60% 48%" },
    { id: "s3", name: "Prime Video", amount: 299, renews_on: "2026-06-02", logo: "▶", color: "212 100% 55%" },
    { id: "s4", name: "YouTube Premium", amount: 159, renews_on: "2026-05-30", logo: "▶", color: "0 75% 62%" },
    { id: "s5", name: "iCloud+", amount: 75, renews_on: "2026-06-09", logo: "☁", color: "200 80% 60%" },
  ] as Subscription[],
  xp: 1240,
  level: 4,
  badges: [
    { id: "x1", label: "First Bill Paid", emoji: "🎯", unlocked: true },
    { id: "x2", label: "5-day Streak", emoji: "🔥", unlocked: true },
    { id: "x3", label: "Budget Boss", emoji: "👑", unlocked: true },
    { id: "x4", label: "Saver Pro", emoji: "💰", unlocked: false },
    { id: "x5", label: "Zero Late", emoji: "⏱️", unlocked: false },
    { id: "x6", label: "Goal Crusher", emoji: "🚀", unlocked: false },
  ] as Badge[],
};

const Ctx = createContext<FinanceState | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return { ...SEED, ...JSON.parse(raw) }; } catch {}
    return SEED;
  });

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const addBudget = useCallback((b: Omit<Budget, "id">) =>
    setState(s => ({ ...s, budgets: [{ ...b, id: crypto.randomUUID() }, ...s.budgets] })), []);
  const updateBudget = useCallback((id: string, patch: Partial<Budget>) =>
    setState(s => ({ ...s, budgets: s.budgets.map(x => x.id === id ? { ...x, ...patch } : x) })), []);
  const removeBudget = useCallback((id: string) =>
    setState(s => ({ ...s, budgets: s.budgets.filter(x => x.id !== id) })), []);

  const addGoal = useCallback((g: Omit<Goal, "id">) =>
    setState(s => ({ ...s, goals: [{ ...g, id: crypto.randomUUID() }, ...s.goals] })), []);
  const contributeGoal = useCallback((id: string, amount: number) =>
    setState(s => ({
      ...s,
      goals: s.goals.map(g => g.id === id ? { ...g, saved: Math.min(g.target, g.saved + amount) } : g),
      xp: s.xp + Math.round(amount / 100),
    })), []);
  const removeGoal = useCallback((id: string) =>
    setState(s => ({ ...s, goals: s.goals.filter(x => x.id !== id) })), []);

  const addSub = useCallback((sub: Omit<Subscription, "id">) =>
    setState(s => ({ ...s, subs: [{ ...sub, id: crypto.randomUUID() }, ...s.subs] })), []);
  const removeSub = useCallback((id: string) =>
    setState(s => ({ ...s, subs: s.subs.filter(x => x.id !== id) })), []);

  const awardXp = useCallback((amount: number) => {
    let result = { leveledUp: false, newLevel: 0 };
    setState(s => {
      const newXp = Math.max(0, s.xp + amount);
      const need = xpForLevel(s.level);
      const leveledUp = amount > 0 && (s.xp % need) + amount >= need;
      const newLevel = leveledUp ? s.level + 1 : s.level;
      result = { leveledUp, newLevel };
      return { ...s, xp: newXp, level: newLevel };
    });
    return result;
  }, []);

  const unlockBadge = useCallback((id: string) => {
    let unlocked = false;
    setState(s => {
      const b = s.badges.find(x => x.id === id);
      if (!b || b.unlocked) return s;
      unlocked = true;
      return { ...s, badges: s.badges.map(x => x.id === id ? { ...x, unlocked: true } : x) };
    });
    return unlocked;
  }, []);

  const value = useMemo<FinanceState>(() => ({
    ...state, addBudget, updateBudget, removeBudget,
    addGoal, contributeGoal, removeGoal, addSub, removeSub,
    awardXp, unlockBadge,
  }), [state, addBudget, updateBudget, removeBudget, addGoal, contributeGoal, removeGoal, addSub, removeSub, awardXp, unlockBadge]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFinance() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFinance must be inside FinanceProvider");
  return ctx;
}

export const xpForLevel = (lvl: number) => 500 + lvl * 500;
