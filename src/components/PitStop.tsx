import { useCallback, useEffect, useRef, useState } from "react";

/* Pit stop challenge: five lights, lights out, change all four tyres as fast as you can.
   The personal best is kept in this browser only. */
type Phase = "idle" | "lights" | "go" | "done";
const NAMES = ["Front left", "Front right", "Rear left", "Rear right"];
const KEY = "aj-pit-best";

function rating(t: number) {
  if (t < 1.6) return "Faster than the real thing. Check the clock again.";
  if (t < 2.4) return "Podium crew. That is close to an F1 stop.";
  if (t < 3.5) return "Solid stop. The strategist is happy.";
  if (t < 5) return "Points finish. The tyres are on.";
  return "Box, box. Try again, the car is waiting.";
}

export default function PitStop() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lit, setLit] = useState(0);
  const [done, setDone] = useState<boolean[]>([false, false, false, false]);
  const [time, setTime] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [best, setBest] = useState<number | null>(() => { try { const v = localStorage.getItem(KEY); return v ? parseFloat(v) : null; } catch { return null; } });
  const [msg, setMsg] = useState("");
  const t0 = useRef(0), timers = useRef<number[]>([]), raf = useRef(0);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); };
  useEffect(() => clear, []);

  const start = useCallback(() => {
    clear(); setPhase("lights"); setLit(0); setDone([false, false, false, false]); setTime(0); setPenalty(0); setMsg("");
    for (let k = 1; k <= 5; k++) timers.current.push(window.setTimeout(() => setLit(k), k * 520));
    timers.current.push(window.setTimeout(() => {
      setLit(0); setPhase("go"); t0.current = performance.now();
      const tick = () => { setTime((performance.now() - t0.current) / 1000); raf.current = requestAnimationFrame(tick); };
      raf.current = requestAnimationFrame(tick);
    }, 5 * 520 + 700 + Math.random() * 1500));
  }, []);

  const tap = useCallback((i: number) => {
    if (phase === "lights") { setPenalty((p) => p + 1); setMsg("Jump start. One second added."); return; }
    if (phase !== "go" || done[i]) return;
    const next = done.map((d, k) => (k === i ? true : d)); setDone(next);
    if (next.every(Boolean)) {
      cancelAnimationFrame(raf.current); setPhase("done");
      const t = (performance.now() - t0.current) / 1000 + penalty; setTime(t);
      if (best === null || t < best) { setBest(t); try { localStorage.setItem(KEY, String(t)); } catch { /* blocked */ } setMsg("New personal best."); } else setMsg(rating(t));
    }
  }, [phase, done, penalty, best]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) tap(n - 1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [tap]);

  const Tyre = ({ i }: { i: number }) => (
    <button onPointerDown={() => tap(i)} aria-label={`${NAMES[i]} tyre${done[i] ? ", changed" : ""}`} disabled={phase === "idle" || phase === "done"}
      className="group relative mx-auto flex h-[clamp(76px,14vw,118px)] w-[clamp(48px,9vw,76px)] touch-manipulation items-center justify-center border-[3px] border-white transition-transform active:scale-95 disabled:cursor-default"
      style={{ background: done[i] ? "var(--accent)" : "#2a2a2e", animation: phase === "go" && !done[i] ? "tyrePulse .5s steps(1) infinite" : undefined }}>
      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white/70" /><span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-white/20" />
      <span className="mono relative z-10 bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-white">{done[i] ? "✓" : i + 1}</span>
    </button>
  );

  return (
    <section id="pit" className="bg-[var(--ink)] py-16 text-white md:py-24" aria-label="Pit stop challenge">
      <div className="gutter"><div className="mx-auto max-w-[1000px]">
        <div className="label mb-4 flex flex-col gap-1 pr-24 text-white/60 sm:flex-row sm:justify-between sm:pr-0"><span className="text-[var(--accent)]">Off track · Pit lane</span><span>Personal best: {best === null ? "none yet" : `${best.toFixed(2)} s`}</span></div>
        <h2 className="disp text-[clamp(36px,5.4vw,76px)] leading-[0.92]">Pit stop challenge</h2>
        <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-white/75">Wait for the lights to go out, then change all four tyres. Tap them, or press 1 to 4. Real crews take about two seconds.</p>

        <div className="mt-8 grid items-center gap-8 md:grid-cols-[1fr_auto] md:gap-14">
          <div className="relative border-[3px] border-white p-4 md:p-8" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
            <div className="mb-4 flex justify-center gap-2 md:gap-3" aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <span key={k} className="h-7 w-7 rounded-full border-[3px] border-white transition-colors md:h-10 md:w-10" style={{ background: lit >= k ? "var(--accent)" : "#1d1d21" }} />)}</div>
            <div className="grid grid-cols-[1fr_minmax(70px,1.2fr)_1fr] items-center gap-y-[clamp(12px,3vw,28px)]">
              <Tyre i={0} />
              <div className="row-span-2 flex h-full min-h-[170px] flex-col items-center justify-between border-[3px] border-white/40 bg-[#17171a] py-3"><span className="chequer-strip h-3 w-full" aria-hidden /><span className="disp text-[clamp(18px,3vw,30px)] text-[var(--accent)]">PIT BOX</span><span className="mono text-[10px] tracking-[0.2em] text-white/50">AJ</span><span className="h-3 w-full bg-[var(--accent)]" /></div>
              <Tyre i={1} />
              <Tyre i={2} /><Tyre i={3} />
            </div>
          </div>
          <div className="text-center md:w-[260px] md:text-left">
            <div className="mono text-[clamp(44px,8vw,76px)] font-semibold leading-none tabular-nums" aria-live="polite">{phase === "idle" ? "0.00" : time.toFixed(2)}<span className="text-[0.4em] opacity-60"> s</span></div>
            {penalty > 0 && <div className="mono mt-1 text-[12px] text-[var(--accent)]">+{penalty}.0 s jump start</div>}
            <p className="mt-3 min-h-[3em] text-[15px] text-white/80">{phase === "lights" ? "Hold… lights out is coming." : phase === "go" ? "GO! Change the tyres." : msg}</p>
            <button onClick={start} disabled={phase === "lights" || phase === "go"} className="mono mt-4 border-[3px] border-white bg-[var(--accent)] px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_#fff] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:opacity-40">{phase === "done" ? "Go again" : "Start the stop"}</button>
            <p className="mono mt-4 text-[11px] text-white/45">Your best time is saved in this browser only.</p>
          </div>
        </div>
      </div></div>
    </section>
  );
}
