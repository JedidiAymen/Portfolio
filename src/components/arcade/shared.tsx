import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { ease } from "../../lib";

/* Shared bits for the Paddock arcade: personal bests live in this browser only. */
export type Bests = {
  qual?: number;                       // best lap, seconds
  pen?: { goals: number; habits: number; won?: boolean };
  strat?: { pos: number; runs: number };
  film?: { pts: number; avg: number };
  eng?: { right: number; secs: number; level?: number };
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
/* Season points: every game turns its best result into 25 down to 1, like a race. */
const F1 = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const tier = (v: number, cuts: number[]) => { const i = cuts.findIndex((c) => v >= c); return F1[i < 0 ? F1.length - 1 : i]; };
export const POLE_LAP = 11.0; // target lap time in seconds
const QUAL_CUTS = [0.5, 1.5, 2.5, 4, 6, 9, 13, 18].map((c) => POLE_LAP + c);
const ENG_TABLE = [2, 5, 8, 12, 15, 25];
export const points = {
  qual: (t?: number) => { if (t === undefined) return 0; const i = QUAL_CUTS.findIndex((c) => t <= c); return i < 0 ? 1 : F1[i]; },
  pen: (b?: Bests["pen"]) => (!b ? 0 : [4, 8, 12, 15, 18, 25][Math.min(5, b.goals)]),
  strat: (b?: Bests["strat"]) => (!b ? 0 : F1[Math.min(9, b.pos - 1)]),
  film: (b?: Bests["film"]) => (!b ? 0 : tier(b.pts, [4200, 3500, 2800, 2200, 1700, 1200, 800, 400])),
  eng: (b?: Bests["eng"]) => (!b ? 0 : Math.round(ENG_TABLE[Math.min(5, Math.floor(b.right))] * (0.6 + 0.2 * (b.level ?? 1)))),
  pit: (t?: number) => (t === undefined ? 0 : t < 1.9 ? 25 : t < 2.3 ? 18 : t < 2.9 ? 15 : t < 3.6 ? 12 : t < 4.6 ? 10 : t < 6 ? 8 : 4),
};
export const seasonTotal = (b: Bests) => points.qual(b.qual) + points.pen(b.pen) + points.strat(b.strat) + points.film(b.film) + points.eng(b.eng) + points.pit(b.pit);
export const seasonTier = (t: number) => (t >= 125 ? "Pole" : t >= 90 ? "Podium" : t >= 50 ? "Points" : t > 0 ? "Rookie" : "Not started");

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
