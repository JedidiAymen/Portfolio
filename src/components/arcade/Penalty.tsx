import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, readBests, saveBest, type GameProps } from "./shared";

/* Penalty shootout: aim at one of nine zones, then stop a power bar. A rival keeper-side shoots too.
   The keeper learns where you shoot, and gets sharper (levels 1 to 3) as you score. A tie after five goes to sudden death. */
const ZN = ["top left", "top centre", "top right", "middle left", "centre", "middle right", "bottom left", "bottom centre", "bottom right"];
const KICKS = 5, MAX_SD = 5;
const isCorner = (z: number) => z === 0 || z === 2;
const adjacent = (a: number, b: number) => a !== b && Math.abs((a % 3) - (b % 3)) <= 1 && Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) <= 1;
const LEVELS = ["Fresh", "Reads patterns", "Sharp"];
const G0 = 0.5, G1 = 0.74; // green zone of the power bar

type Res = "goal" | "saved" | "miss";

export default function Penalty({ setStatus }: GameProps) {
  const [aim, setAim] = useState<number | null>(null);
  const [res, setRes] = useState<Res[]>([]);
  const [rival, setRival] = useState<boolean[]>([]);
  const [counts, setCounts] = useState<number[]>(Array(9).fill(0));
  const [phase, setPhase] = useState<"aim" | "power" | "flight" | "result" | "done">("aim");
  const [dive, setDive] = useState(4);
  const [ball, setBall] = useState<number | null>(null);
  const [power, setPower] = useState(0);
  const [msg, setMsg] = useState("");
  const [streak, setStreak] = useState(0);
  const [outcome, setOutcome] = useState<"win" | "lose" | null>(null);
  const timer = useRef(0), raf = useRef(0), pw = useRef(0), t0 = useRef(0);
  useEffect(() => () => { clearTimeout(timer.current); cancelAnimationFrame(raf.current); }, []);

  const goals = res.filter((r) => r === "goal").length, theirs = rival.filter(Boolean).length;
  const level = Math.min(2, Math.floor(goals / 2));
  const kick = res.length;
  const sudden = kick >= KICKS;
  useEffect(() => { setStatus(phase === "done" ? `${goals} – ${theirs}` : `${sudden ? "Sudden death" : `Kick ${Math.min(kick + 1, KICKS)} / ${KICKS}`} · ${goals} – ${theirs} · Level ${level + 1} keeper`); }, [kick, goals, theirs, phase, level, sudden, setStatus]);

  const habits = counts.filter((c) => c >= 2).length;
  const hot = counts.indexOf(Math.max(...counts));
  const note = counts[hot] >= 2 ? `You have gone ${ZN[hot]} ${counts[hot] === 2 ? "twice" : `${counts[hot]} times`}. Expect a dive that way.` : kick === 0 ? "Fresh keeper. He knows nothing about you yet." : "He is still watching. Mix it up.";

  const startPower = () => {
    if (aim === null || phase !== "aim") return;
    setPhase("power"); t0.current = performance.now();
    const tick = () => { const e = (performance.now() - t0.current) / 1000; const v = 1 - Math.abs(((e * 0.85) % 2) - 1); pw.current = v; setPower(v); raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  };

  const shoot = useCallback(() => {
    if (phase !== "power" || aim === null) return;
    cancelAnimationFrame(raf.current);
    const p = pw.current;
    const w = counts.map((c) => 1 + c * (1.6 + level * 1.2));
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    for (; k < 9; k++) { r -= w[k]; if (r <= 0) break; }
    k = Math.min(8, k);
    setDive(k); setBall(aim); setPhase("flight");
    const over = p > G1 ? Math.random() < 0.15 + (p - G1) * 2.2 : false;
    const miss = over || (isCorner(aim) && Math.random() < 0.15);
    const weak = p < G0 ? (G0 - p) * 0.9 : 0; // soft shots are easier to save
    const perfect = p >= G0 && p <= G1;
    const sameChance = (isCorner(aim) ? 0.8 : 0.95) + weak - (perfect ? 0.1 : 0);
    const adjChance = 0.18 + level * 0.06 + weak - (perfect ? 0.1 : 0);
    const saved = !miss && (k === aim ? Math.random() < Math.min(0.99, sameChance) : adjacent(k, aim) && Math.random() < Math.max(0, adjChance));
    const rs: Res = miss ? "miss" : saved ? "saved" : "goal";
    timer.current = window.setTimeout(() => {
      const nr = [...res, rs]; setRes(nr);
      const theyScore = Math.random() < 0.62 + level * 0.04; const nrival = [...rival, theyScore]; setRival(nrival);
      setCounts((c) => c.map((x, i) => (i === aim ? x + 1 : x)));
      setStreak((s) => (rs === "goal" ? s + 1 : 0));
      const g = nr.filter((x) => x === "goal").length, t = nrival.filter(Boolean).length;
      setMsg(rs === "goal" ? (perfect ? "CLEAN STRIKE!" : "GOAL!") : rs === "saved" ? "SAVED. He read you." : over ? "Over the bar. Too much power." : "Off the post. Too ambitious.");
      const finished = nr.length >= KICKS && (g !== t || nr.length >= KICKS + MAX_SD);
      if (finished) {
        const win = g > t; setOutcome(win ? "win" : g === t ? null : "lose"); setPhase("done");
        const prev = readBests().pen, h = counts.map((x, i) => (i === aim ? x + 1 : x)).filter((c) => c >= 2).length;
        const sc = Math.min(5, g);
        if (!prev || sc > prev.goals || (sc === prev.goals && win && !prev.won)) saveBest("pen", { goals: sc, habits: h, won: win });
      } else setPhase("result");
    }, 900);
  }, [phase, aim, counts, level, res, rival]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (phase === "power") shoot(); else if (phase === "aim" && aim !== null) startPower(); else if (phase === "result") next(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, aim, shoot]);

  const next = () => { setAim(null); setBall(null); setDive(4); setPhase("aim"); setMsg(""); setPower(0); };
  const again = () => { setRes([]); setRival([]); setCounts(Array(9).fill(0)); setStreak(0); setOutcome(null); next(); };

  const cell = (i: number) => ({ left: `${(i % 3) * 33.333}%`, top: `${Math.floor(i / 3) * 33.333}%` });
  const max = Math.max(1, ...counts);
  const dots = Math.max(KICKS, res.length + (phase === "done" ? 0 : 1));

  return (
    <div className="grid min-h-full md:grid-cols-[1fr_340px]">
      <div className="gutter py-8">
        <div className="label text-[var(--accent)]">{phase === "done" ? (outcome === "win" ? "You win the shootout" : outcome === "lose" ? "Shootout lost" : "Level") : phase === "aim" ? (sudden ? "Sudden death · your turn" : "Your turn") : phase === "power" ? "Stop the bar in the green" : phase === "flight" ? "In the air" : "Result"}</div>
        <h2 className="disp mt-2 text-[clamp(32px,5vw,68px)] leading-[0.92]">{phase === "done" ? `${goals} – ${theirs}` : phase === "result" ? msg : phase === "power" ? "Now time it" : "Aim, then time it"}</h2>
        <p className="mt-3 max-w-[48ch] text-[15px] text-[var(--ink)]/75">Pick a zone, then stop the power bar. Too soft is easy to save, too hard can fly over the bar. Top corners are harder to save and harder to hit.</p>

        <div className="relative mx-auto mt-8 w-full max-w-[720px]">
          <div className="relative aspect-[2/1] border-[8px] border-b-0 border-[var(--ink)] bg-[repeating-linear-gradient(0deg,rgba(0,0,0,.08)_0_1px,transparent_1px_14px),repeating-linear-gradient(90deg,rgba(0,0,0,.08)_0_1px,transparent_1px_14px)]">
            {Array.from({ length: 9 }, (_, i) => (
              <button key={i} onClick={() => phase === "aim" && setAim(i)} aria-label={`Aim ${ZN[i]}`} disabled={phase !== "aim"}
                className="absolute h-[33.333%] w-[33.333%] touch-manipulation border-2 border-[var(--accent)]/70 transition-colors hover:bg-[var(--accent)]/15"
                style={{ ...cell(i), background: aim === i ? "rgba(217,16,10,.35)" : undefined }}>
                {aim === i && phase === "aim" && <span className="mono text-[13px] font-semibold">AIM</span>}
              </button>
            ))}
            <div className="pointer-events-none absolute h-[33.333%] w-[22%] bg-[#7D22D6] transition-all duration-500 ease-out" style={{ left: `${(dive % 3) * 33.333 + 5.5}%`, top: `${Math.floor(dive / 3) * 33.333}%`, transform: phase === "flight" || phase === "result" || phase === "done" ? `rotate(${(dive % 3 - 1) * 28}deg)` : undefined }}>
              <span className="disp absolute inset-0 flex items-center justify-center text-[clamp(10px,2vw,20px)] text-white">Keeper</span>
            </div>
            {ball !== null && <span className="pointer-events-none absolute h-[7%] w-[3.5%] rounded-full bg-[var(--ink)] transition-all duration-700 ease-out" style={{ left: `${(ball % 3) * 33.333 + 14.8}%`, top: `${Math.floor(ball / 3) * 33.333 + 13}%` }} />}
          </div>
          <div className="h-[6px] bg-[var(--ink)]" />
        </div>

        <div className="mx-auto mt-6 w-full max-w-[720px]">
          <div className="label flex justify-between gap-3"><span>Power · stop it in the green</span><span className="text-[#12a150]">Clean strike zone</span></div>
          <button onPointerDown={() => (phase === "power" ? shoot() : phase === "aim" && aim !== null ? startPower() : undefined)} disabled={phase !== "power" && !(phase === "aim" && aim !== null)} aria-label="Power bar, press to stop"
            className="relative mt-2 block h-[34px] w-full touch-manipulation border-[3px] border-[var(--ink)] disabled:cursor-default" style={{ background: `linear-gradient(90deg,#d7d4cf 0 ${G0 * 100}%,#12a150 ${G0 * 100}% ${G1 * 100}%,var(--accent) ${G1 * 100}%)` }}>
            <span className="absolute -top-2 h-[calc(100%+16px)] w-[6px] bg-[var(--ink)]" style={{ left: `calc(${power * 100}% - 3px)` }} />
          </button>
          <div className="mt-4">
            {phase === "aim" && <Btn onClick={startPower} disabled={aim === null}>{aim === null ? "Pick a zone first" : "Start the power bar →"}</Btn>}
            {phase === "power" && <Btn onClick={shoot}>Shoot now</Btn>}
            {phase === "result" && <Btn onClick={next}>{kick >= KICKS ? "Sudden death →" : "Next kick →"}</Btn>}
            {phase === "done" && <Btn onClick={again}>Go again</Btn>}
            <span className="mono ml-3 text-[11px] text-[var(--ink)]/50">Space also works</span>
          </div>
        </div>
      </div>

      <aside className="bg-[var(--ink)] p-6 text-white md:p-8">
        <div className="label text-white/60">You</div>
        <div className="mt-3 flex flex-wrap gap-2">{Array.from({ length: dots }, (_, i) => <span key={i} className="h-8 w-8 rounded-full border-[3px] border-white" style={{ background: res[i] === "goal" ? "var(--accent)" : res[i] ? "#fff" : "transparent" }} />)}</div>
        <div className="label mt-4 text-white/60">Rival</div>
        <div className="mt-3 flex flex-wrap gap-2">{Array.from({ length: dots }, (_, i) => <span key={i} className="h-8 w-8 rounded-full border-[3px] border-white/60" style={{ background: rival[i] === true ? "#7D22D6" : rival[i] === false ? "#444" : "transparent" }} />)}</div>
        <div className="label mt-6 text-white/60">Keeper level</div>
        <div className="mono mt-2 text-[15px]">{level + 1} · {LEVELS[level]}</div>
        <div className="mt-2 h-[6px] bg-white/20"><div className="h-full bg-[#7D22D6]" style={{ width: `${((level + 1) / 3) * 100}%` }} /></div>
        <div className="label mt-6 text-white/60">Streak</div>
        <div className="mono mt-1 text-[30px]">{streak}</div>
        <div className="label mt-6 text-white/60">What the keeper has learned</div>
        <ul className="mono mt-3 grid gap-2 text-[12px]">
          {counts.map((c, i) => c > 0 && <li key={i} className="flex items-center gap-3"><span className="w-[92px] shrink-0 capitalize">{ZN[i]}</span><span className="h-2 bg-[var(--accent)]" style={{ width: `${(c / max) * 90}px` }} /><span>×{c}</span></li>)}
          {counts.every((c) => c === 0) && <li className="text-white/45">Nothing yet.</li>}
        </ul>
        <div className="mt-5 border-[3px] border-white p-4 text-[14px] leading-snug"><b>Keeper note:</b> {note}</div>
        {phase === "done" && <p className="mono mt-4 text-[12px] text-white/60">Keeper learned {habits} habit{habits === 1 ? "" : "s"}. Best saved in this browser.</p>}
      </aside>
    </div>
  );
}
