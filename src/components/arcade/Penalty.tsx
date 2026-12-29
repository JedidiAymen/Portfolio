import { useEffect, useRef, useState } from "react";
import { Btn, readBests, saveBest, type GameProps } from "./shared";

/* Penalty shootout: five kicks, nine zones. The keeper dives by weighted chance, and every zone you pick
   makes that zone more likely next time, so five kicks cannot all go to the same corner. */
const ZN = ["top left", "top centre", "top right", "middle left", "centre", "middle right", "bottom left", "bottom centre", "bottom right"];
const KICKS = 5;
const isCorner = (z: number) => z === 0 || z === 2;
const adjacent = (a: number, b: number) => a !== b && Math.abs((a % 3) - (b % 3)) <= 1 && Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) <= 1;

type Res = "goal" | "saved" | "miss";

export default function Penalty({ setStatus }: GameProps) {
  const [aim, setAim] = useState<number | null>(null);
  const [kick, setKick] = useState(0);
  const [results, setResults] = useState<Res[]>([]);
  const [counts, setCounts] = useState<number[]>(Array(9).fill(0));
  const [phase, setPhase] = useState<"aim" | "flight" | "result" | "done">("aim");
  const [dive, setDive] = useState<number>(4);
  const [ball, setBall] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const goals = results.filter((r) => r === "goal").length;
  useEffect(() => { setStatus(phase === "done" ? `${goals} / ${KICKS} goals` : `Kick ${Math.min(kick + 1, KICKS)} / ${KICKS} · ${goals} goal${goals === 1 ? "" : "s"}`); }, [kick, goals, phase, setStatus]);

  const habits = counts.filter((c) => c >= 2).length;
  const hot = counts.indexOf(Math.max(...counts));
  const note = counts[hot] >= 2 ? `You have gone ${ZN[hot]} ${counts[hot] === 2 ? "twice" : `${counts[hot]} times`}. Expect a dive that way.` : kick === 0 ? "Fresh keeper. He knows nothing about you yet." : "He is still watching. Mix it up.";

  const shoot = () => {
    if (aim === null || phase !== "aim") return;
    // keeper picks by weights learned from past shots, plus a little noise
    const w = counts.map((c) => 1 + c * 2.8);
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    for (; k < 9; k++) { r -= w[k]; if (r <= 0) break; }
    k = Math.min(8, k);
    setDive(k); setBall(aim); setPhase("flight");
    const miss = isCorner(aim) && Math.random() < 0.2;
    const saved = !miss && (k === aim ? Math.random() < (isCorner(aim) ? 0.85 : 0.97) : adjacent(k, aim) && Math.random() < 0.22);
    const res: Res = miss ? "miss" : saved ? "saved" : "goal";
    timer.current = window.setTimeout(() => {
      const nr = [...results, res]; setResults(nr); setCounts((c) => c.map((x, i) => (i === aim ? x + 1 : x)));
      setMsg(res === "goal" ? "GOAL!" : res === "saved" ? "SAVED. He read you." : "Off the post. Too ambitious.");
      if (nr.length === KICKS) {
        setPhase("done");
        const g = nr.filter((x) => x === "goal").length, prev = readBests().pen;
        const h = counts.map((x, i) => (i === aim ? x + 1 : x)).filter((c) => c >= 2).length;
        if (!prev || g > prev.goals) saveBest("pen", { goals: g, habits: h });
      } else setPhase("result");
    }, 900);
  };
  const next = () => { setKick((k) => k + 1); setAim(null); setBall(null); setDive(4); setPhase("aim"); setMsg(""); };
  const again = () => { setKick(0); setResults([]); setCounts(Array(9).fill(0)); setAim(null); setBall(null); setDive(4); setPhase("aim"); setMsg(""); };

  const cell = (i: number) => ({ left: `${(i % 3) * 33.333}%`, top: `${Math.floor(i / 3) * 33.333}%` });
  const max = Math.max(1, ...counts);

  return (
    <div className="grid min-h-full md:grid-cols-[1fr_340px]">
      <div className="gutter py-8">
        <div className="label text-[var(--accent)]">{phase === "done" ? "Final whistle" : phase === "aim" ? "Your turn" : phase === "flight" ? "In the air" : msg}</div>
        <h2 className="disp mt-2 text-[clamp(34px,5.4vw,72px)] leading-[0.92]">{phase === "done" ? `${goals} out of ${KICKS}` : phase === "result" ? msg : "Pick a corner"}</h2>
        <p className="mt-3 max-w-[44ch] text-[15px] text-[var(--ink)]/75">Tap one of the nine zones. Top corners are harder to save, and harder to hit. The keeper remembers where you shoot.</p>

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
          <div className="relative mt-6 flex h-[60px] justify-center"><span className={`h-9 w-9 rounded-full bg-[var(--ink)] transition-opacity ${ball !== null ? "opacity-20" : ""}`} /></div>
        </div>
      </div>

      <aside className="bg-[var(--ink)] p-6 text-white md:p-8">
        <div className="label text-white/60">Kicks</div>
        <div className="mt-3 flex gap-2">{Array.from({ length: KICKS }, (_, i) => <span key={i} className="h-9 w-9 rounded-full border-[3px] border-white" style={{ background: results[i] === "goal" ? "var(--accent)" : results[i] ? "#fff" : "transparent" }} />)}</div>
        <div className="label mt-8 text-white/60">What the keeper has learned</div>
        <ul className="mono mt-3 grid gap-2 text-[12px]">
          {counts.map((c, i) => c > 0 && <li key={i} className="flex items-center gap-3"><span className="w-[92px] shrink-0 capitalize">{ZN[i]}</span><span className="h-2 bg-[var(--accent)]" style={{ width: `${(c / max) * 100}px` }} /><span>×{c}</span></li>)}
          {counts.every((c) => c === 0) && <li className="text-white/45">Nothing yet.</li>}
        </ul>
        <div className="mt-6 border-[3px] border-white p-4 text-[14px] leading-snug"><b>Keeper note:</b> {note}</div>
        <div className="mt-6">
          {phase === "aim" && <Btn dark onClick={shoot} disabled={aim === null}>Take the kick →</Btn>}
          {phase === "result" && <Btn dark onClick={next}>Next kick →</Btn>}
          {phase === "done" && <Btn dark onClick={again}>Go again</Btn>}
        </div>
        {phase === "done" && <p className="mono mt-4 text-[12px] text-white/60">Keeper learned {habits} habit{habits === 1 ? "" : "s"}. Best saved in this browser.</p>}
      </aside>
    </div>
  );
}
