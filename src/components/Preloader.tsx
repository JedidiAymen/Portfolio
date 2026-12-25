import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ease } from "../lib";

/* The greeting intro, as a race start: every greeting lights one more column of the start gantry,
   "Lights out" releases them, and the black panel lifts to reveal the red poster. */
const WORDS = ["Hello", "Bonjour", "مرحبا", "Ciao", "Hola", "こんにちは", "Lights out"];
const LAMPS = 5;

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [h, setH] = useState(800);
  useEffect(() => { setH(window.innerHeight); }, []);
  useEffect(() => {
    if (i === WORDS.length - 1) { const t = setTimeout(onDone, 750); return () => clearTimeout(t); }
    const t = setTimeout(() => setI(i + 1), i === 0 ? 650 : 220);
    return () => clearTimeout(t);
  }, [i, onDone]);
  const out = i === WORDS.length - 1;
  const lit = out ? 0 : Math.min(i + 1, LAMPS);
  const w = typeof window !== "undefined" ? window.innerWidth : 1200;
  const flat = `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${h} 0 ${h} L0 0`;
  const curve = `M0 0 L${w} 0 L${w} ${h} Q${w / 2} ${h + 260} 0 ${h} L0 0`;
  return (
    <motion.div className="fixed inset-0 z-[100] flex flex-col items-center justify-center" style={{ color: "#fff" }} role="status" aria-label="Loading"
      exit={{ y: "-100vh", transition: { duration: 0.8, ease, delay: 0.1 } }}>
      <svg className="absolute left-0 top-0 h-[calc(100%+300px)] w-full" aria-hidden="true">
        <motion.path fill="var(--ink)" initial={{ d: flat }} animate={{ d: flat }} exit={{ d: curve, transition: { duration: 0.8, ease } }} />
      </svg>

      {/* start gantry */}
      <div className="relative z-10 mb-[clamp(28px,6vh,64px)] flex gap-[clamp(8px,1.6vw,18px)] bg-[#1b1b1e] p-[clamp(10px,1.6vw,18px)]" aria-hidden="true">
        {Array.from({ length: LAMPS }).map((_, c) => (
          <div key={c} className="flex flex-col gap-[clamp(8px,1.4vw,14px)]">
            {[0, 1].map((r) => (
              <span key={r} className="block h-[clamp(30px,5.4vw,58px)] w-[clamp(30px,5.4vw,58px)] rounded-full transition-colors duration-100"
                style={{ background: c < lit ? "var(--accent)" : "#2c2c31", boxShadow: c < lit ? "inset 0 0 0 3px rgba(255,255,255,.18)" : "inset 0 0 0 3px rgba(255,255,255,.04)" }} />
            ))}
          </div>
        ))}
      </div>

      <motion.p key={i} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.14, ease: "easeOut" }}
        className="relative z-10 px-6 text-center font-['Archivo'] text-[clamp(44px,9vw,120px)] font-black italic uppercase leading-none tracking-[-0.03em] [font-stretch:125%]"
        style={{ color: out ? "var(--accent)" : "#fff" }}>
        {WORDS[i]}
      </motion.p>

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-[clamp(16px,3vw,48px)] pb-6 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60" aria-hidden="true">
        <span>{out ? "Lights out" : `Start lights ${lit} / ${LAMPS}`}</span>
        <span>AJ · 2026</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 h-2" aria-hidden="true"
        style={{ background: "conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0) 0 0 / 16px 16px" , opacity: 0.9 }} />
    </motion.div>
  );
}
