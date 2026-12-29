import { useEffect, useMemo, useState } from "react";
import { Btn, readBests, saveBest, type GameProps } from "./shared";

/* Race strategist: five calls in a made-up 52-lap race. Not real race data.
   Each run rolls whether rain arrives and whether a safety car comes, so the right call changes between runs. */
type Ev = { rain: boolean; sc: boolean };
type Opt = { title: string; sub: string; pit?: boolean; run: (e: Ev) => [number, string] }; // seconds gained (negative is good)
type Call = { lap: number; head: string; kicker: string; radio: string; gap: string; rain: string; age: string; curve: "cliff" | "rain" | "sc" | "gap" | "final"; opts: Opt[] };

const CALLS: Call[] = [
  { lap: 12, head: "The undercut window", kicker: "Tyre grip, softs", radio: "The car behind is 1.4 seconds back and his tyres are fresher. He will pit next lap if you don't.", gap: "+1.4 s", rain: "15 %", age: "12 laps", curve: "gap", opts: [
    { pit: true, title: "Box now", sub: "Take the undercut before he does.", run: () => [-2.4, "You came out ahead of him on fresh tyres. The undercut worked."] },
    { title: "Stay out", sub: "Keep track position, extend the stint.", run: () => [3.8, "He pitted, rejoined on fresh rubber and went past within three laps."] },
    { pit: true, title: "Box next lap", sub: "Respond to him, not predict him.", run: () => [0.6, "You covered him, but you lost a little time waiting."] } ] },
  { lap: 23, head: "The cliff is coming", kicker: "Tyre grip, softs", radio: "Rain is possible in about ten laps. The car behind is two seconds back. Your call.", gap: "+2.1 s", rain: "60 %", age: "21 laps", curve: "cliff", opts: [
    { pit: true, title: "Box now for mediums", sub: "Lose about 20 seconds in the pits, gain grip.", run: (e) => e.rain ? [4.5, "The rain arrived. Mediums on a wet track cost you a spin and a second stop."] : [-1.2, "Good grip, no drama. The stop paid back over the stint."] },
    { pit: true, title: "Box for intermediates", sub: "A bet on the rain arriving early.", run: (e) => e.rain ? [-8, "The rain came and you were already on the right tyre. Brilliant."] : [9, "It stayed dry. The intermediates melted and you stopped again."] },
    { title: "Stay out", sub: "Keep track position, risk the cliff.", run: (e) => e.rain ? [-2.5, "The first drops cooled the softs and you got away with it."] : [6, "The cliff hit on lap 27. You lost three seconds a lap."] } ] },
  { lap: 31, head: "Safety car, maybe", kicker: "Track status", radio: "Debris at turn 9. Race control is looking at it. The pit lane is open. Pit or stay out?", gap: "+2.9 s", rain: "40 %", age: "8 laps", curve: "sc", opts: [
    { pit: true, title: "Box under the safety car", sub: "Cheap stop if it comes out.", run: (e) => e.sc ? [-10.5, "The safety car was deployed. You got a stop for half the usual cost."] : [4.8, "No safety car. You pitted under green and lost 20 seconds for nothing."] },
    { title: "Stay out", sub: "Keep the track position.", run: (e) => e.sc ? [5.2, "The safety car came and the cars behind pitted for free."] : [-1.5, "Nothing happened. Free track position."] },
    { title: "Wait one lap", sub: "Let race control decide.", run: (e) => e.sc ? [-3.5, "Safety car, one lap late. You still saved some time."] : [0.5, "Nothing came. A small, safe loss."] } ] },
  { lap: 38, head: "Pace or tyres", kicker: "Engineer on the radio", radio: "Car ahead is 3.2 seconds up and struggling with his front tyres. You can push or manage yours.", gap: "−3.2 s", rain: "30 %", age: "14 laps", curve: "gap", opts: [
    { title: "Push for ten laps", sub: "Chase him down, use the tyres.", run: (e) => e.rain ? [-1, "You caught him just as the rain arrived and passed in the spray."] : [-3.5, "You caught him by lap 44 and made it stick."] },
    { title: "Manage the tyres", sub: "Save them for a late attack.", run: () => [1.2, "Safe, but the gap grew and the late attack never came."] },
    { title: "Hold the gap", sub: "Stay put until he drops back.", run: () => [0.3, "He held on. Nothing gained, nothing lost."] } ] },
  { lap: 47, head: "Final stint", kicker: "Last call", radio: "Five laps left. Fuel is fine. The car behind has a better top speed. Deploy early or late?", gap: "+0.9 s", rain: "10 %", age: "9 laps", curve: "final", opts: [
    { title: "Deploy early", sub: "Build a cushion for the last laps.", run: () => [-2.2, "You built a gap he could not close."] },
    { title: "Save it for the last lap", sub: "Hit him with a surprise.", run: () => [2.8, "He passed you before the final lap. Too late to hit back."] },
    { title: "Defend the inside", sub: "Cover the line and give up lap time.", run: () => [0.8, "He backed off, but the defence cost a few tenths."] } ] },
];

const GRID = 4, STOPS = 2;
const posFrom = (sum: number) => Math.max(1, Math.min(10, Math.round(GRID + sum / 4)));

export default function Strategist({ setStatus }: GameProps) {
  const [i, setI] = useState(0);
  const [sum, setSum] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [out, setOut] = useState("");
  const [ev, setEv] = useState<Ev>(() => ({ rain: Math.random() < 0.5, sc: Math.random() < 0.5 }));
  const [done, setDone] = useState(false);
  const [stops, setStops] = useState(STOPS);
  const [log, setLog] = useState<{ lap: number; head: string; pick: string; d: number; text: string }[]>([]);
  const [runs] = useState(() => (readBests().strat?.runs ?? 0));
  const c = CALLS[Math.min(i, CALLS.length - 1)];
  useEffect(() => { setStatus(done ? "Chequered flag" : `Call ${i + 1} / 5 · Lap ${c.lap} of 52`); }, [i, done, c.lap, setStatus]);

  const choose = (k: number) => {
    if (picked !== null) return;
    const o = c.opts[k]; if (o.pit && stops <= 0) return;
    const [d, text] = o.run(ev); setPicked(k); setOut(text); setSum((x) => x + d); if (o.pit) setStops((x) => x - 1);
    setLog((l) => [...l, { lap: c.lap, head: c.head, pick: o.title, d, text }]);
  };
  const next = () => {
    if (i === CALLS.length - 1) {
      const pos = posFrom(sum), prev = readBests().strat;
      saveBest("strat", { pos: !prev || pos < prev.pos ? pos : prev.pos, runs: (prev?.runs ?? 0) + 1 });
      setDone(true);
    } else { setI(i + 1); setPicked(null); setOut(""); }
  };
  const again = () => { setI(0); setSum(0); setStops(STOPS); setLog([]); setPicked(null); setOut(""); setDone(false); setEv({ rain: Math.random() < 0.5, sc: Math.random() < 0.5 }); };

  // grip curve: soft falls off a cliff, medium holds. The marker sits at the current tyre age.
  const curve = useMemo(() => {
    const soft = Array.from({ length: 40 }, (_, k) => { const x = k / 39, y = 0.9 - 0.85 / (1 + Math.exp(-(x - 0.52) * 11)); return `${k ? "L" : "M"}${70 + x * 600} ${40 + (1 - y) * 250}`; }).join(" ");
    const med = Array.from({ length: 40 }, (_, k) => { const x = k / 39, y = 0.82 - 0.32 * x * x; return `${k ? "L" : "M"}${70 + x * 600} ${40 + (1 - y) * 250}`; }).join(" ");
    const inter = Array.from({ length: 40 }, (_, k) => { const x = k / 39, y = 0.5 - 0.1 * x + (x > 0.55 ? 0.28 * (x - 0.55) : 0); return `${k ? "L" : "M"}${70 + x * 600} ${40 + (1 - y) * 250}`; }).join(" ");
    return { soft, med, inter };
  }, []);
  const mx = 70 + Math.min(1, parseInt(c.age) / 40) * 600;

  if (done) {
    const pos = posFrom(sum);
    return (
      <div className="gutter mx-auto max-w-[760px] py-14 text-center">
        <div className="label text-[var(--accent)]">Chequered flag · made-up race</div>
        <h2 className="disp mt-3 text-[clamp(56px,12vw,150px)] leading-[0.9]">P{pos}</h2>
        <p className="mt-4 text-[17px] text-[var(--ink)]/80">{pos <= 2 ? "That is a strategist's drive. The wall is delighted." : pos <= 5 ? "Points. A few calls could have been braver." : "A tough day on the pit wall. The next race starts from the same grid."} Started P{GRID}, total {sum <= 0 ? "gained" : "lost"} {Math.abs(sum).toFixed(1)} s.</p>
        <div className="mx-auto mt-8 max-w-[620px] text-left"><div className="label text-[var(--ink)]/60">Replay · what each call did</div>
          <ol className="mt-3 grid gap-3">{log.map((l, k) => (<li key={k} className="border-[3px] border-[var(--ink)] p-3" style={{ boxShadow: "4px 4px 0 var(--ink)" }}><div className="flex items-baseline justify-between gap-3"><span className="mono text-[11px] uppercase tracking-[0.08em]">Lap {l.lap} · {l.pick}</span><b className="mono text-[13px]" style={{ color: l.d <= 0 ? "#12a150" : "var(--accent)" }}>{l.d <= 0 ? "−" : "+"}{Math.abs(l.d).toFixed(1)} s</b></div><p className="mt-1 text-[14px] leading-snug text-[var(--ink)]/80">{l.text}</p></li>))}</ol></div>
        <p className="mono mt-6 text-[12px] text-[var(--ink)]/55">Run {runs + 1}. Rain and safety cars are rolled fresh each time, so the best call changes. Best result saved in this browser.</p>
        <div className="mt-8"><Btn onClick={again}>Race again</Btn></div>
      </div>
    );
  }

  return (
    <div className="grid min-h-full md:grid-cols-[1.25fr_1fr]">
      <div className="gutter py-8">
        <div className="label text-[var(--accent)]">{c.kicker}</div>
        <h2 className="disp mt-2 text-[clamp(30px,4.6vw,60px)] leading-[0.95]">{c.head}</h2>
        <div className="mt-5 border-[3px] border-[var(--ink)] bg-white">
          <svg viewBox="0 0 700 330" className="block w-full" role="img" aria-label="Tyre grip against laps for soft and medium tyres">
            {[0, 1, 2, 3, 4].map((k) => <line key={k} x1="60" x2="690" y1={50 + k * 60} y2={50 + k * 60} stroke="#0b0b0c" strokeOpacity=".1" />)}
            <rect x="380" y="20" width="110" height="290" fill="#7D22D6" opacity=".15" />
            <text x="385" y="38" className="mono" fontSize="12" fill="#7D22D6">PIT WINDOW</text>
            <path d={curve.med} fill="none" stroke="#0b0b0c" strokeWidth="3" strokeDasharray="8 7" /><path d={curve.inter} fill="none" stroke="#12a150" strokeWidth="3" strokeDasharray="3 6" /><text x="470" y="320" className="mono" fontSize="11" fill="#12a150">INTERS, IF RAIN</text><path d={curve.soft} fill="none" stroke="#D9100A" strokeWidth="5" />
            <text x="78" y="62" className="mono" fontSize="12" fill="#D9100A">SOFT</text><text x="78" y="118" className="mono" fontSize="12" fill="#0b0b0c">MEDIUM (if you stop)</text>
            <line x1={mx} x2={mx} y1="20" y2="310" stroke="#0b0b0c" strokeWidth="3" /><text x={mx + 6} y="302" className="mono" fontSize="12">YOU · LAP {c.lap}</text>
          </svg>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Gap", c.gap, ""], ["Rain chance", c.rain, "text-[#7D22D6]"], ["Tyre age", c.age, "text-[var(--accent)]"], ["Stops left", `${stops}`, stops === 0 ? "text-[var(--accent)]" : ""]].map(([l, v, cl]) => (
            <div key={l} className="border-[3px] border-[var(--ink)] p-3"><div className="label text-[var(--ink)]/60">{l}</div><div className={`mono mt-1 text-[clamp(18px,2.4vw,28px)] font-semibold ${cl}`}>{v}</div></div>
          ))}
        </div>
        <p className="mono mt-4 text-[11px] text-[var(--ink)]/50">A made-up race for fun. Not real race data.</p>
      </div>

      <div className="gutter border-t-[3px] border-[var(--ink)] py-8 md:border-l-[3px] md:border-t-0">
        <div className="label text-[var(--ink)]/60">Radio from the pit wall</div>
        <p className="mt-3 border-[3px] border-[var(--ink)] bg-[var(--ink)] p-4 text-[16px] leading-snug text-white" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>“{c.radio}”</p>
        <div className="mt-8 grid gap-4">
          {c.opts.map((o, k) => (
            <button key={k} onClick={() => choose(k)} disabled={picked !== null || (!!o.pit && stops <= 0)}
              className="touch-manipulation border-[3px] border-[var(--ink)] p-4 text-left transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
              style={{ boxShadow: "5px 5px 0 var(--ink)", background: picked === k ? "var(--accent)" : "var(--paper)", color: picked === k ? "#fff" : undefined, opacity: (picked !== null && picked !== k) || (!!o.pit && stops <= 0 && picked === null) ? 0.4 : 1 }}>
              <div className="disp text-[clamp(18px,2.2vw,26px)] leading-none">{o.title}</div><div className="mt-2 text-[14px] opacity-80">{o.pit && stops <= 0 ? "No pit stops left." : o.sub}</div>
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-6">
            <p className="border-l-[6px] border-[var(--accent)] pl-3 text-[15px] leading-snug">{out}</p>
            <div className="mt-4"><Btn onClick={next}>{i === CALLS.length - 1 ? "See the finish" : "Next call →"}</Btn></div>
          </div>
        )}
        <div className="label mt-6 text-[var(--ink)]/50">Decisions made: {"●".repeat(i + (picked !== null ? 1 : 0))}{"○".repeat(5 - i - (picked !== null ? 1 : 0))}</div>
      </div>
    </div>
  );
}
