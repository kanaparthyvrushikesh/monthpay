import { useState } from "react";
import { ScanLine, Sparkles, Check, Camera, Image as ImageIcon } from "lucide-react";
import { formatINR } from "@/features/bills/store";

type Phase = "idle" | "scanning" | "extracting" | "done";

export default function Scan() {
  const [phase, setPhase] = useState<Phase>("idle");

  const start = () => {
    setPhase("scanning");
    setTimeout(() => setPhase("extracting"), 1600);
    setTimeout(() => setPhase("done"), 3200);
  };

  return (
    <div className="px-5 pt-12 pb-6 animate-fade-in">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">OCR Scanner</p>
        <h1 className="mt-1 text-2xl font-bold">Scan a bill</h1>
        <p className="mt-1 text-sm text-muted-foreground">Point at any receipt — AI fills the rest.</p>
      </header>

      {/* Viewfinder */}
      <section
        className="relative mt-6 aspect-[3/4] overflow-hidden rounded-[32px] glass-strong"
      >
        <div
          aria-hidden
          className="absolute -inset-1/3 opacity-60 animate-mesh-spin"
          style={{ background: "var(--gradient-mesh)" }}
        />
        <div className="absolute inset-0 flex items-center justify-center p-8">
          {/* Mock receipt */}
          <div className="relative h-full w-full max-w-[220px]">
            <div className="absolute inset-0 rounded-2xl bg-foreground/95 p-4 text-[8px] leading-relaxed text-background shadow-2xl">
              <p className="text-center font-bold">SuperMart</p>
              <p className="text-center opacity-60">12 May 2026</p>
              <div className="mt-2 space-y-0.5">
                <p>Milk 1L ............... 64</p>
                <p>Bread .................. 42</p>
                <p>Eggs (12) .............. 96</p>
                <p>Detergent ............ 285</p>
                <p>Coffee ............... 419</p>
              </div>
              <div className="mt-2 border-t border-dashed border-background/30 pt-1 text-right font-bold">
                Total ₹906
              </div>
            </div>
          </div>
        </div>

        {/* Corner brackets */}
        {["top-4 left-4 border-l-2 border-t-2", "top-4 right-4 border-r-2 border-t-2", "bottom-4 left-4 border-l-2 border-b-2", "bottom-4 right-4 border-r-2 border-b-2"].map(c => (
          <span key={c} className={`absolute h-6 w-6 rounded-md border-primary ${c}`} />
        ))}

        {/* Scan line */}
        {phase === "scanning" && (
          <div className="absolute inset-x-6 top-0 h-1 animate-scan-line rounded-full bg-primary shadow-[0_0_24px_4px_hsl(212_100%_60%/0.7)]" />
        )}

        {/* Extracting overlay */}
        {phase === "extracting" && (
          <div className="absolute inset-x-6 bottom-6 rounded-2xl glass-strong p-4 animate-fade-in">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl animate-ai-pulse" style={{ background: "var(--gradient-ai)" }}>
                <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
              </div>
              <p className="text-xs font-semibold shimmer bg-clip-text">Extracting items, total & date…</p>
            </div>
          </div>
        )}

        {/* Done overlay */}
        {phase === "done" && (
          <div className="absolute inset-x-6 bottom-6 rounded-2xl glass-strong p-4 animate-scale-in">
            <div className="flex items-center gap-2 text-success">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-success/20">
                <Check className="h-4 w-4" />
              </div>
              <p className="text-xs font-semibold">Captured</p>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
              <Field label="Merchant" value="SuperMart" />
              <Field label="Date" value="12 May" />
              <Field label="Total" value={formatINR(906)} />
            </div>
          </div>
        )}
      </section>

      {/* Controls */}
      <section className="mt-6 flex items-center justify-center gap-6">
        <button className="flex h-12 w-12 items-center justify-center rounded-2xl surface-high tap-scale text-muted-foreground">
          <ImageIcon className="h-5 w-5" />
        </button>
        <button
          onClick={start}
          disabled={phase !== "idle" && phase !== "done"}
          className="relative flex h-20 w-20 items-center justify-center rounded-full text-primary-foreground tap-scale disabled:opacity-70"
          style={{ background: "var(--gradient-ai)", boxShadow: "var(--shadow-glow-strong)" }}
        >
          <span className="absolute inset-0 rounded-full animate-ai-pulse" />
          {phase === "scanning" || phase === "extracting" ? (
            <ScanLine className="h-7 w-7 animate-pulse" />
          ) : phase === "done" ? (
            <Check className="h-7 w-7" />
          ) : (
            <Camera className="h-7 w-7" />
          )}
        </button>
        <button className="flex h-12 w-12 items-center justify-center rounded-2xl surface-high tap-scale text-muted-foreground">
          <Sparkles className="h-5 w-5" />
        </button>
      </section>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        {phase === "idle" && "Tap the shutter to begin"}
        {phase === "scanning" && "Hold steady…"}
        {phase === "extracting" && "AI processing…"}
        {phase === "done" && "Bill saved to your tracker"}
      </p>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl surface p-2">
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-xs font-semibold">{value}</p>
    </div>
  );
}