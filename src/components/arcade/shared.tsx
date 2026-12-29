import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { ease } from "../../lib";

/* Shared bits for the Paddock arcade: personal bests live in this browser only. */
export type Bests = {
  qual?: number;                       // best lap, seconds
  pen?: { goals: number; habits: number };
  strat?: { pos: number; runs: number };
  film?: { pts: number; avg: number };
  eng?: { right: number; secs: number };
  pit?: number;                        // seconds
};
const KEY = "aj-arcade";
const PIT_KEY = "aj-pit-best";

export function readBests(): Bests {
  try {
    const b: Bests = JSON.parse(localStorage.getItem(KEY) || "{}");
    const p = localStorage.getItem(PIT_KEY);
    if (p && (b.pit === undefined || parseFloat(p) < b.pit)) b.pit = parseFloat(p);
    return b;
  } catch { return {}; }
}
export function saveBest<K extends keyof Bests>(k: K, v: Bests[K]) {
  try {
    const b = readBests(); b[k] = v;
    localStorage.setItem(KEY, JSON.stringify(b));
    if (k === "pit" && typeof v === "number") localStorage.setItem(PIT_KEY, String(v));
    window.dispatchEvent(new Event("aj-bests"));
  } catch { /* storage blocked */ }
}
export function useBests() {
  const [b, setB] = useState<Bests>(readBests);
  useEffect(() => {
    const on = () => setB(readBests());
    window.addEventListener("aj-bests", on); window.addEventListener("storage", on);
    return () => { window.removeEventListener("aj-bests", on); window.removeEventListener("storage", on); };
  }, []);
  return b;
}
export const fmtLap = (s: number) => {
  const m = Math.floor(s / 60), r = s - m * 60;
  return `${m}:${r.toFixed(2).padStart(5, "0")}`;
};

export type GameProps = { setStatus: (s: string) => void };

export function Btn({ children, onClick, disabled, dark, className = "" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; dark?: boolean; className?: string }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`mono touch-manipulation border-[3px] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:opacity-40 ${dark ? "border-white bg-[var(--accent)] text-white shadow-[4px_4px_0_#fff]" : "border-[var(--ink)] bg-[var(--accent)] text-white shadow-[4px_4px_0_var(--ink)]"} ${className}`}>
      {children}
    </button>
  );
}

export function Lights({ n, total = 5, wrong = [] }: { n: number; total?: number; wrong?: number[] }) {
  return (
    <div className="flex gap-2" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-7 w-7 rounded-full border-[3px] border-white md:h-9 md:w-9" style={{ background: wrong.includes(i) ? "#fff" : i < n ? "var(--accent)" : "#1d1d21" }} />
      ))}
    </div>
  );
}

/* Full-screen frame every game opens in. */
export function Shell({ tag, status, dark, onClose, children }: { tag: string; status: string; dark?: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div data-lenis-prevent role="dialog" aria-label={tag}
      className={`fixed inset-0 z-[85] flex flex-col overflow-hidden ${dark ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] text-[var(--ink)]"}`}
      initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.6, ease }}>
      <div className="flex shrink-0 items-center justify-between gap-3 bg-[var(--paper)] py-3 text-[var(--ink)] gutter">
        <span className="label -skew-x-12 bg-[var(--accent)] px-3 py-1 text-white">{tag}</span>
        <span className="label hidden text-center sm:block" aria-live="polite">{status}</span>
        <button onClick={onClose} className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:bg-[var(--accent)] hover:text-white">Close ✕</button>
      </div>
      <div className="chequer-strip h-[14px] shrink-0" />
      <div className="label bg-[var(--paper)] py-1 text-center text-[var(--ink)] sm:hidden">{status}</div>
      <div className="relative min-h-0 flex-1 overflow-y-auto" data-lenis-prevent>{children}</div>
    </motion.div>
  );
}
