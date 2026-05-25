import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState(""); // raw digits
  const [shake, setShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Indian mobile: 10 digits, must start with 6-9
  const validate = (digits: string): string | null => {
    if (digits.length === 0) return "Phone number is required";
    if (digits.length < 10) return "Enter all 10 digits";
    if (!/^[6-9]/.test(digits)) return "Number must start with 6, 7, 8, or 9";
    if (!/^\d{10}$/.test(digits)) return "Only digits are allowed";
    return null;
  };
  const valid = validate(phone) === null;
  const formatted = phone.length > 5 ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone;

  const onChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 10);
    setPhone(digits);
    if (errorMsg) setErrorMsg(validate(digits));
  };

  const submit = () => {
    const msg = validate(phone);
    if (msg) {
      setErrorMsg(msg);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      navigate("/app");
    }, 600);
  };

  const google = () => {
    toast("Google sign-in", { description: "Demo only" });
    setTimeout(() => navigate("/app"), 500);
  };

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col px-6">
      {/* subtle ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, hsl(212 100% 60% / 0.18), transparent 60%)",
        }}
      />

      <header className="relative pt-24 text-center animate-fade-in">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 glow-primary">
          <span className="text-xl font-bold text-primary">M</span>
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">MonthPay</h1>
        <p className="mt-2 text-sm text-muted-foreground">Stay on top of your monthly life</p>
      </header>

      <section className="relative mt-16 flex-1 animate-fade-in">
        <label className="mb-3 block text-xs uppercase tracking-wider text-muted-foreground">
          Phone number
        </label>
        <div className={`flex items-center gap-2 rounded-2xl surface-elevated p-1.5 ring-1 transition-all focus-within:ring-primary/40 focus-within:shadow-[var(--shadow-glow)] ${shake ? "animate-shake" : ""} ${errorMsg ? "ring-destructive/60" : "ring-transparent"}`}>
          <span className="px-3 text-sm font-medium text-muted-foreground">+91</span>
          <Input
            inputMode="numeric"
            autoComplete="tel-national"
            value={formatted}
            onChange={e => onChange(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") submit(); }}
            placeholder="98765 43210"
            aria-invalid={!!errorMsg}
            className="h-12 flex-1 border-0 bg-transparent text-base tracking-wider tabular-nums focus-visible:ring-0"
          />
          {valid && (
            <span className="mr-2 text-xs font-semibold text-success animate-fade-in">✓</span>
          )}
        </div>
        <div className="mt-2 flex h-4 items-center justify-between text-xs">
          {errorMsg ? (
            <span className="text-destructive animate-fade-in">{errorMsg}</span>
          ) : (
            <span className="text-muted-foreground/70">We'll send a one-time code</span>
          )}
          <span className="tabular-nums text-muted-foreground/60">{phone.length}/10</span>
        </div>

        <button
          onClick={submit}
          disabled={!valid || loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-semibold text-primary-foreground glow-primary tap-scale disabled:opacity-40 disabled:shadow-none"
        >
          {loading ? "Continuing…" : "Continue"} {!loading && <ArrowRight className="h-4 w-4" />}
        </button>

        <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-wider text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          or
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          onClick={google}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-border bg-surface py-3.5 text-sm font-medium tap-scale"
        >
          <GoogleIcon /> Continue with Google
        </button>
      </section>

      <footer className="relative pb-10 pt-8 text-center">
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3" /> Your data is secure
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground/70">
          By continuing, you agree to our{" "}
          <span className="text-foreground/70">Terms</span> &{" "}
          <span className="text-foreground/70">Privacy Policy</span>
        </p>
      </footer>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.9 12.9-5l-6-5c-2 1.4-4.4 2.2-6.9 2.2-5.3 0-9.7-3.4-11.3-8.1l-6.5 5C9.6 39 16.2 43.5 24 43.5z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.5l6 5C40.8 35 43.5 30 43.5 24c0-1.2-.1-2.4-.4-3.5z"/>
    </svg>
  );
}