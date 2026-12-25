import { motion } from "framer-motion";
import { experience } from "../data";
import { reduced } from "../lib";

/* A tyre-strategy chart of the current season: who Aymen is working with, and for how long.
   Dates come from data.ts. The bars draw themselves from the left, like a strategy graphic on F1 TV. */
const START = Date.UTC(2026, 0, 1), END = Date.UTC(2027, 11, 31);
const pos = (d: number) => Math.min(100, Math.max(0, ((d - START) / (END - START)) * 100));
const OUT = [0.76, 0, 0.24, 1] as const;

type Stint = { label: string; sub: string; from: number; to: number | "fade"; style: "ink" | "paper" | "line" };
const NOW = Date.now();

export default function Stints({ go }: { go: boolean }) {
  const still = reduced();
  const exp = (id: string) => experience.find((e) => e.where.startsWith(id));
  const stints: Stint[] = [
    { label: "ENSI", sub: exp("ENSI")?.title ?? "", from: START, to: "fade", style: "paper" },
    { label: "LARODEC", sub: exp("LARODEC")?.title ?? "", from: Date.UTC(2026, 5, 1), to: NOW, style: "ink" },
    { label: "Orange Digital Center", sub: exp("Orange")?.title ?? "", from: Date.UTC(2026, 6, 1), to: NOW, style: "line" },
  ];
  const nowPct = pos(NOW);
  const t = (d: number, dur = 0.8) => (still ? { duration: 0 } : { duration: dur, delay: d, ease: OUT });
  return (
    <div className="w-full text-[var(--ink)]">
      <motion.div className="mb-3 flex items-end justify-between text-[12px] font-semibold uppercase tracking-[0.16em]" initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={t(1.0, 0.5)}>
        <span>Season strategy</span><span className="opacity-70">stints so far</span>
      </motion.div>
      <div className="relative" role="img" aria-label="Timeline: ENSI studies through 2027, research internship at LARODEC since June 2026, internship at Orange Digital Center since July 2026.">
        {/* axis */}
        <div className="relative mb-2 h-4 text-[11px] font-semibold tracking-[0.12em]" aria-hidden="true">
          <span className="absolute left-0">2026</span><span className="absolute" style={{ left: "50%" }}>2027</span>
          {[0, 25, 50, 75].map((p) => <i key={p} className="absolute top-3.5 h-1.5 w-px bg-[var(--ink)]" style={{ left: `${p}%` }} />)}
        </div>
        <div className="relative grid gap-2.5 border-t-2 border-[var(--ink)] pt-3">
          {stints.map((s, i) => {
            const l = pos(s.from), w = (s.to === "fade" ? 100 : pos(s.to)) - l;
            return (
              <div key={s.label} className="relative h-[46px]">
                <motion.div className="absolute inset-y-0 origin-left overflow-hidden" style={{ left: `${l}%`, width: `${w}%`, ...(s.style === "line" ? { border: "3px solid var(--ink)" } : {}), background: s.style === "ink" ? "var(--ink)" : s.style === "paper" ? "var(--paper)" : "transparent", color: s.style === "ink" ? "#fff" : "var(--ink)", WebkitMaskImage: s.to === "fade" ? "linear-gradient(90deg,#000 70%,transparent)" : undefined, maskImage: s.to === "fade" ? "linear-gradient(90deg,#000 70%,transparent)" : undefined }}
                  initial={{ scaleX: 0 }} animate={go ? { scaleX: 1 } : {}} transition={t(1.1 + i * 0.18, 0.9)}>
                  {s.style === "paper" && <span className="absolute inset-y-0 left-3 flex flex-col justify-center whitespace-nowrap leading-tight"><b className="font-['Archivo'] text-[15px] font-black italic uppercase tracking-[-0.01em] [font-stretch:125%]">{s.label}</b><small className="text-[11px] opacity-80">{s.sub}</small></span>}
                </motion.div>
                {s.style !== "paper" && (
                  <motion.span className="absolute inset-y-0 flex max-w-[46%] flex-col justify-center leading-tight md:max-w-none md:whitespace-nowrap" style={{ left: `calc(${l + w}% + 14px)` }} initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={t(1.8 + i * 0.18, 0.5)}>
                    <b className="font-['Archivo'] text-[13px] font-black italic uppercase tracking-[-0.01em] [font-stretch:125%] md:text-[15px]">{s.label}</b><small className="text-[11px] opacity-80">{s.sub}</small>
                  </motion.span>
                )}
              </div>
            );
          })}
          {/* now */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute -bottom-1 -top-6 w-[3px] origin-top bg-[#fff]" style={{ left: `calc(${nowPct}% - 1.5px)` }}
            initial={{ scaleY: 0 }} animate={go ? { scaleY: 1 } : {}} transition={t(1.6, 0.6)}>
            <span className="absolute -top-0.5 right-1 -translate-y-full whitespace-nowrap bg-[#fff] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[var(--accent)]" style={{ transform: "translateY(-100%)" }}>NOW</span>
          </motion.div>
        </div>
        {/* what comes next */}
        <motion.div aria-hidden="true" className="mt-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ marginLeft: `${nowPct}%` }}
          initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={t(2.0, 0.5)}>
          <span className="h-0 flex-1 border-t-[3px] border-dashed border-[var(--ink)]" />PFE 2027 →
        </motion.div>
      </div>
    </div>
  );
}
