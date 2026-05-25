import { NavLink } from "react-router-dom";
import { Home, BarChart3, Plus, Bot, User } from "lucide-react";

const items = [
  { to: "/app", icon: Home, label: "Home", end: true },
  { to: "/app/analytics", icon: BarChart3, label: "Stats" },
  { to: "/app/add", icon: Plus, label: "Add", primary: true },
  { to: "/app/chat", icon: Bot, label: "AI" },
  { to: "/app/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4 pb-5 pt-2"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 -top-6 h-12 rounded-full opacity-70 blur-2xl"
        style={{ background: "var(--gradient-balance)" }}
      />
      <div className="glass-strong relative flex items-center justify-between rounded-[28px] px-2 py-2 shadow-[0_-12px_40px_-16px_hsl(0_0%_0%/0.7)]">
        {items.map(({ to, icon: Icon, label, primary, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              primary
                ? "relative -mt-7 mx-1 flex h-14 w-14 items-center justify-center rounded-full text-primary-foreground tap-scale animate-ai-pulse"
                : `group relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 tap-scale transition-colors ${
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }`
            }
            style={primary ? { background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow-strong)" } : undefined}
          >
            {({ isActive }) => (
              <>
                {!primary && isActive && (
                  <span
                    className="absolute inset-x-3 top-1 h-1 rounded-full"
                    style={{ background: "var(--gradient-ai)" }}
                  />
                )}
                <Icon className={primary ? "h-6 w-6" : "h-[18px] w-[18px]"} strokeWidth={primary ? 2.5 : 2.2} />
                {!primary && (
                  <span className="text-[10px] font-medium tracking-wide">{label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}