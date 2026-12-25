import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile } from "../data";
import { useEggs } from "../eggs/EggContext";
import { reduced } from "../lib";
import Stints from "./Stints";

/* Red poster with a live-classification board. The name is the poster; the board is the content:
   row 1 is Aymen, rows 2-4 are what he does, the purple row is the fastest lap (the win).
   Rows slide in one by one like F1 TV results, the kerb band runs underneath. */
const OUT = [0.76, 0, 0.24, 1] as const;

const ROWS = [
  { n: "Data", g: "pipelines · forecasting" },
  { n: "Agents", g: "LLM agents" },
  { n: "Systems", g: "full-stack" },
];

export default function Hero({ ready = true }: { ready?: boolean }) {
  const still = reduced();
  const go = ready || still;
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 90]);
  // easter eggs: "drs" replays the whole entrance, "gomu" stretches the name like rubber
  const { active } = useEggs();
  const [run, setRun] = useState(0);
  useEffect(() => { if (active.drs) setRun((r) => r + 1); }, [active.drs]);
  // the kerb band drifts on its own and surges with scroll speed
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const kx = useMotionValue(0);
  const stripe = useRef<HTMLElement>(null);
  useAnimationFrame((_, dt) => {
    if (still) return;
    const period = (stripe.current?.offsetWidth ?? 130) * 2;
    kx.set((kx.get() - (22 + Math.abs(vel.get()) * 0.12) * (dt / 1000)) % period);
  });
  const t = (delay: number, duration = 0.7) => (still ? { duration: 0 } : { duration, delay, ease: OUT });
  const row = (i: number) => ({ initial: { x: "110%", opacity: 0 }, animate: go ? { x: 0, opacity: 1 } : {}, transition: t(0.9 + i * 0.14) });

  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden" style={{ background: "var(--accent)", color: "var(--ink)" }}>
      <motion.div style={{ y }} className="relative z-10 flex flex-1 flex-col justify-end gutter pb-8 pt-[clamp(84px,11vh,110px)]">
        <div key={`b${run}`} className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,500px)] md:gap-12">
          <div className="grid gap-9 md:gap-10">
        <h1 className="relative" key={`n${run}`}>
          <span className="sr-only">{profile.name}, {profile.role}</span>
          <motion.span aria-hidden="true" animate={active.gomu ? { scaleX: [1, 1.7, 0.75, 1.25, 0.92, 1], scaleY: [1, 0.7, 1.2, 0.9, 1.05, 1] } : { scaleX: 1, scaleY: 1 }} transition={{ duration: 1.4, ease: "easeOut" }} className="relative block origin-left -skew-x-[4deg] font-['Archivo'] font-black italic uppercase leading-[0.88] tracking-[-0.045em] [font-stretch:125%] text-[clamp(64px,19vw,110px)] md:text-[clamp(72px,min(11.2vw,calc((100vw_-_660px)/4.9)),172px)]">
            {["Aymen", "Jedidi"].map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[0.04em]">
                <motion.span className="block" initial={{ x: "-105%" }} animate={go ? { x: 0 } : {}} transition={t(0.15 + i * 0.12, 0.9)}>{w}</motion.span>
              </span>
            ))}
          </motion.span>
        </h1>
            <Stints go={go} />
          </div>
          <div className="grid gap-5">
          <motion.div className="hidden md:block" initial={{ opacity: 0, y: 20 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(0.7, 0.7)} aria-hidden="true">
            <span className="inline-block -skew-x-12 bg-[var(--ink)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white">Round 01 · Season 2025–2026</span>
            <p className="mt-4 font-['Archivo'] text-[clamp(26px,2.9vw,44px)] font-black italic uppercase leading-[0.98] tracking-[-0.02em] [font-stretch:125%]">{profile.role}</p>
          </motion.div>
          <div className="w-full">
          <motion.div className="mb-2.5 flex justify-between text-[12px] font-semibold uppercase tracking-[0.16em]"
            initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={t(0.8, 0.5)}>
            <span>Classification</span><span>Based in {profile.location}</span>
          </motion.div>
          <div className="font-['Archivo'] italic text-white" aria-label={`${profile.focus}. Orange Summer Challenge 2026, first place.`}>
            {ROWS.map((r, i) => (
              <motion.div key={r.n} {...row(i)}><div className="board-row"><span className="board-p">{i + 1}</span><span className="board-bar" />
                <span className="board-n">{r.n}</span><span className="board-g">{r.g}</span></div></motion.div>
            ))}
            <motion.div {...row(3)}><div className="board-row board-fl"><span className="board-p">FL</span><span className="board-bar" />
              <span className="board-n">Orange Summer Challenge 2026</span><span className="board-g">1st place</span></div></motion.div>
          </div>
          </div>
            <motion.a href={`mailto:${profile.email}`} className="group flex items-center gap-4 bg-[var(--ink)] px-5 py-4 text-white" initial={{ opacity: 0, y: 24 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={t(2.1, 0.7)}>
              <span className="relative flex h-3 w-3 shrink-0"><span className="absolute inset-0 animate-ping rounded-full bg-white/60" /><span className="relative h-3 w-3 rounded-full bg-white" /></span>
              <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold uppercase tracking-[0.16em] opacity-70">Next stint · open to work</span>
                <span className="block font-['Archivo'] text-[clamp(17px,1.7vw,24px)] font-black italic uppercase leading-tight [font-stretch:125%]">6-month PFE, starting 2027</span></span>
              <span className="shrink-0 text-[20px] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </motion.a>
          </div>
        </div>
      </motion.div>

      {/* kerb band */}
      <div aria-hidden="true" className="relative z-10 shrink-0">
        <div className="h-1.5" style={{ background: "var(--ink)" }} />
        <motion.div key={`k${run}`} className="relative h-[clamp(54px,11vh,104px)] overflow-hidden" initial={{ y: "100%" }} animate={go ? { y: 0 } : {}} transition={t(0.4, 0.9)}>
          <div className="absolute -inset-x-16 inset-y-0 -skew-x-[24deg]">
            <motion.div style={{ x: kx }} className="flex h-full w-max">
              {Array.from({ length: 36 }).map((_, i) => <i key={i} ref={i === 0 ? stripe : undefined} className="block h-full w-[clamp(70px,9vw,130px)] shrink-0" style={{ background: i % 2 ? "transparent" : "var(--paper)" }} />)}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
