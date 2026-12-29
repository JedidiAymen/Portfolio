import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Lights, readBests, saveBest, type GameProps } from "./shared";

/* Four tyres: five lights, lights out, change all four tyres as fast as you can. Jump the start and it costs a second. */
type Phase = "idle" | "lights" | "go" | "done";
const NAMES = ["Front left", "Front right", "Rear left", "Rear right"];
const HOLD = 320; // ms each wheel gun must be held
const crew = (t?: number) => (t === undefined ? "Rookie" : t < 2.3 ? "Podium" : t < 3.6 ? "Points" : "Rookie");
const rating = (t: number) => t < 1.6 ? "Faster than the real thing. Check the clock again." : t < 2.4 ? "Podium crew. That is close to an F1 stop." : t < 3.5 ? "Solid stop. The strategist is happy." : t < 5 ? "Points finish. The tyres are on." : "Box, box. Try again, the car is waiting.";

export default function PitGame({ setStatus }: GameProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lit, setLit] = useState(0);
  const [done, setDone] = useState([false, false, false, false]);
  const [time, setTime] = useState(0);
  const [penalty, setPenalty] = useState(0);
  const [msg, setMsg] = useState("");
  const [nextT, setNextT] = useState(0);
  const [holding, setHolding] = useState<number | null>(null);
  const hold = useRef<{ i: number; id: number } | null>(null), nextRef = useRef(0), pen = useRef(0);
  const [best, setBest] = useState<number | undefined>(() => readBests().pit);
  const t0 = useRef(0), timers = useRef<number[]>([]), raf = useRef(0);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); };
  useEffect(() => clear, []);
  useEffect(() => { setStatus(best === undefined ? "Wait for the lights" : `Personal best ${best.toFixed(2)} s`); }, [best, setStatus]);

  const start = useCallback(() => {
    clear(); setPhase("lights"); setLit(0); setDone([false, false, false, false]); setTime(0); setPenalty(0); setMsg(""); setNextT(0); nextRef.current = 0; pen.current = 0; setHolding(null); hold.current = null;
    for (let k = 1; k <= 5; k++) timers.current.push(window.setTimeout(() => setLit(k), k * 520));
    timers.current.push(window.setTimeout(() => {
      setLit(0); setPhase("go"); t0.current = performance.now();
      const tick = () => { setTime((performance.now() - t0.current) / 1000); raf.current = requestAnimationFrame(tick); };
      raf.current = requestAnimationFrame(tick);
    }, 5 * 520 + 700 + Math.random() * 1500));
  }, []);

  const finish = useCallback(() => {
    cancelAnimationFrame(raf.current); setPhase("done");
    const t = (performance.now() - t0.current) / 1000 + pen.current; setTime(t);
    const prev = readBests().pit;
    if (prev === undefined || t < prev) { setBest(t); saveBest("pit", t); setMsg(`New personal best. Crew level: ${crew(t)}.`); } else setMsg(rating(t));
  }, []);

  const release = useCallback(() => { if (hold.current) { clearTimeout(hold.current.id); hold.current = null; setHolding(null); } }, []);
  const press = useCallback((i: number) => {
    if (phase === "lights") { pen.current += 1; setPenalty((p) => p + 1); setMsg("Jump start. One second added."); return; }
    if (phase !== "go" || done[i] || hold.current) return;
    if (i !== nextRef.current) { pen.current += 1; setPenalty((p) => p + 1); setMsg(`Wrong order. Tyre ${nextRef.current + 1} is next. One second added.`); return; }
    setHolding(i);
    const id = window.setTimeout(() => {
      hold.current = null; setHolding(null);
      setDone((d) => d.map((x, k) => (k === i ? true : x))); nextRef.current = i + 1; setNextT(i + 1);
      if (i === 3) finish();
    }, HOLD);
    hold.current = { i, id };
  }, [phase, done, finish]);

  useEffect(() => {
    const kd = (e: KeyboardEvent) => { if (e.repeat) return; const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) press(n - 1); if (e.key === "Enter" && (phase === "idle" || phase === "done")) start(); };
    const ku = (e: KeyboardEvent) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) release(); };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, [press, release, start, phase]);

  const Tyre = ({ i }: { i: number }) => (
    <button onPointerDown={() => press(i)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} aria-label={`${NAMES[i]} tyre${done[i] ? ", changed" : ""}`} disabled={phase === "idle" || phase === "done"}
      className="relative mx-auto flex h-[clamp(90px,16vh,150px)] w-[clamp(56px,10vw,96px)] touch-manipulation items-center justify-center border-[3px] border-white transition-transform active:scale-95 disabled:cursor-default"
      style={{ background: done[i] ? "var(--accent)" : "#2a2a2e", outline: phase === "go" && nextT === i && !done[i] ? "4px solid #7D22D6" : undefined, outlineOffset: 3 }}>
      {holding === i && <span className="absolute inset-x-0 bottom-0 bg-[var(--accent)]" style={{ animation: `holdFill ${HOLD}ms linear forwards` }} />}
      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-white/70" /><span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-white/20" />
      <span className="mono relative z-10 bg-[var(--ink)] px-2 py-1 text-[13px] font-bold text-white">{done[i] ? "✓" : i + 1}</span>{phase === "go" && nextT === i && !done[i] && <span className="label absolute bottom-1 z-10 text-[9px]">Hold</span>}
    </button>
  );

  return (
    <div className="gutter mx-auto flex min-h-full max-w-[980px] flex-col items-center justify-center gap-8 py-8 text-white md:flex-row md:gap-14">
      <div className="relative w-full max-w-[460px] border-[3px] border-white p-5 md:p-8" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
        <div className="mb-5 flex justify-center"><Lights n={lit} /></div>
        <div className="grid grid-cols-[1fr_minmax(80px,1.3fr)_1fr] items-center gap-y-6">
          <Tyre i={0} />
          <div className="row-span-2 flex h-full min-h-[200px] flex-col items-center justify-between border-[3px] border-white/40 bg-[#17171a] py-3"><span className="chequer-strip h-3 w-full" aria-hidden /><span className="disp text-[clamp(18px,3vw,28px)] text-[var(--accent)]">Pit box</span><span className="mono text-[10px] tracking-[0.2em] text-white/50">AJ</span><span className="h-3 w-full bg-[var(--accent)]" /></div>
          <Tyre i={1} /><Tyre i={2} /><Tyre i={3} />
        </div>
      </div>
      <div className="text-center md:w-[260px] md:text-left">
        <div className="label text-[var(--accent)]">Four tyres · Crew level: {crew(best)}</div>
        <div className="mono mt-2 text-[clamp(48px,8vw,80px)] font-semibold leading-none tabular-nums" aria-live="polite">{phase === "idle" ? "0.00" : time.toFixed(2)}<span className="text-[0.4em] opacity-60"> s</span></div>
        {penalty > 0 && <div className="mono mt-1 text-[12px] text-[var(--accent)]">+{penalty}.0 s jump start</div>}
        <p className="mt-3 min-h-[3em] text-[15px] text-white/80">{phase === "lights" ? "Hold… lights out is coming." : phase === "go" ? "GO! Change the tyres." : msg || "Wait for the lights to go out. Then work in order, 1 to 4: hold each tyre until it clicks (or hold the key 1 to 4), then move on. The wrong order or a jump start adds a second."}</p>
        <Btn dark onClick={start} disabled={phase === "lights" || phase === "go"} className="mt-4">{phase === "done" ? "Go again" : "Start the stop"}</Btn>
      </div>
    </div>
  );
}
