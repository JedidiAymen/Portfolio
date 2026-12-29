import { useEffect, useRef, useState } from "react";
import { Btn, Lights, readBests, saveBest, type GameProps } from "./shared";

/* Beat the engineer: five short snippets, one bug each. Tap the wrong line and lock it in before the lights go out. */
type Snip = { says: string; lines: string[]; bug: number; why: string };
const POOL: Snip[] = [
  { says: "The score looks too good.", bug: 1, lines: ["X, y = load_laps()", "scaler = StandardScaler().fit(X)", "X = scaler.transform(X)", "X_tr, X_te, y_tr, y_te = train_test_split(X, y)", "model = LGBMRegressor().fit(X_tr, y_tr)", "print(model.score(X_te, y_te))"], why: "The scaler learned from the test rows before the split, so test information leaked into training. Fit it on the training rows only." },
  { says: "It is only right on the data it has seen.", bug: 5, lines: ["X_tr, X_te, y_tr, y_te = train_test_split(X, y)", "model = Ridge().fit(X_tr, y_tr)", "pred = model.predict(X_tr)", "err = mean_absolute_error(y_tr, pred)", "print(f'MAE {err:.2f}')", "print('ready to ship')"].map((l, i) => (i === 2 ? "pred = model.predict(X_tr)" : l)), why: "" },
  { says: "Every run adds to the last one.", bug: 0, lines: ["def add_stop(stop, stops=[]):", "    stops.append(stop)", "    return stops", "", "a = add_stop('lap 12')", "b = add_stop('lap 30')"], why: "A default list is created once and shared by every call, so the second call sees the first call's stop. Use None as the default and build a new list inside." },
  { says: "Next season's laps are in the training set.", bug: 1, lines: ["laps = load_season_laps()", "tr, te = train_test_split(laps, shuffle=True)", "model.fit(tr.X, tr.y)", "print(model.score(te.X, te.y))", "", "# forecasting the next race"], why: "Shuffling a time series mixes future laps into training. Split by date so the test laps all come after the training laps." },
  { says: "The average looks low.", bug: 1, lines: ["def mean_pace(times):", "    total = sum(times)", "    return total / len(times) - 1", "", "print(mean_pace([92.1, 91.8, 92.4]))", ""], why: "The minus one is applied after the division, so every result is off by one second. The mean is just total divided by count." },
  { says: "It skips the last lap.", bug: 1, lines: ["laps = [88.2, 87.9, 88.4, 87.7]", "for i in range(len(laps) - 1):", "    print(i + 1, laps[i])", "", "best = min(laps)", "print(best)"], why: "range(len(laps) - 1) stops one early, so the last lap is never printed. Use range(len(laps)) or loop over the list." },
  { says: "It crashed on the third stint.", bug: 2, lines: ["stints = {'soft': 12, 'medium': 20}", "for tyre in ['soft', 'medium', 'hard']:", "    print(tyre, stints[tyre])", "", "total = sum(stints.values())", "print(total)"], why: "The loop asks for 'hard', which is not in the dictionary, so it raises a KeyError. Use .get('hard', 0) or add the key first." },
];
// the second snippet needs its bug on the predict line, fixed below
POOL[1].bug = 2; POOL[1].why = "The model is scored on the same rows it was trained on, which says nothing about new data. Predict on the test rows instead.";

const ROUNDS = 5, SECS = 12;

export default function Engineer({ setStatus }: GameProps) {
  const [deck, setDeck] = useState(() => [...POOL].sort(() => Math.random() - 0.5).slice(0, ROUNDS));
  const [r, setR] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [phase, setPhase] = useState<"play" | "reveal" | "done">("play");
  const [left, setLeft] = useState(SECS);
  const [ok, setOk] = useState<boolean[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const t0 = useRef(performance.now()), raf = useRef(0);
  const s = deck[r];

  const lock = (timeout = false) => {
    cancelAnimationFrame(raf.current);
    const right = !timeout && pick === s.bug, took = Math.min(SECS, (performance.now() - t0.current) / 1000);
    setOk((a) => [...a, right]); setUsed((a) => [...a, took]); setPhase("reveal");
  };
  useEffect(() => {
    if (phase !== "play") return;
    t0.current = performance.now();
    const tick = () => { const e = (performance.now() - t0.current) / 1000; setLeft(Math.max(0, SECS - e)); if (e >= SECS) lock(true); else raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, r]);
  useEffect(() => { setStatus(phase === "done" ? `${ok.filter(Boolean).length} / ${ROUNDS}` : `${ok.filter(Boolean).length} lights · ${left.toFixed(1)} s left`); }, [ok, left, phase, setStatus]);

  const right = ok.filter(Boolean).length, total = used.reduce((a, b) => a + b, 0);
  const next = () => {
    if (r === ROUNDS - 1) {
      setPhase("done");
      const prev = readBests().eng;
      if (!prev || right > prev.right || (right === prev.right && total < prev.secs)) saveBest("eng", { right, secs: total });
    } else { setR(r + 1); setPick(null); setPhase("play"); setLeft(SECS); }
  };
  const again = () => { setDeck([...POOL].sort(() => Math.random() - 0.5).slice(0, ROUNDS)); setR(0); setPick(null); setOk([]); setUsed([]); setLeft(SECS); setPhase("play"); };

  if (phase === "done") {
    return (
      <div className="gutter mx-auto max-w-[760px] py-14 text-center text-white">
        <div className="label text-[var(--accent)]">All lights out</div>
        <h2 className="disp mt-3 text-[clamp(52px,11vw,130px)] leading-[0.9]">{right} / {ROUNDS}</h2>
        <div className="mt-6 flex justify-center"><Lights n={right} total={ROUNDS} wrong={ok.map((x, i) => (x ? -1 : i))} /></div>
        <p className="mono mt-4 text-[13px] text-white/60">{total.toFixed(1)} s on the clock · best saved in this browser</p>
        <div className="mt-8"><Btn dark onClick={again}>Go again</Btn></div>
      </div>
    );
  }

  return (
    <div className="gutter mx-auto max-w-[1100px] py-8 text-white">
      <div className="flex items-start justify-between gap-4">
        <div><div className="label text-[var(--accent)]">The engineer says</div><h2 className="disp mt-2 text-[clamp(26px,4.4vw,56px)] leading-[0.95]">“{s.says}”</h2><p className="mt-2 text-[15px] text-white/65">One line is wrong. Tap it, then lock it in.</p></div>
        <Lights n={right} total={ROUNDS} wrong={ok.map((x, i) => (x ? -1 : i))} />
      </div>
      <div className="mt-3 h-2 bg-white/15"><div className="h-full bg-[var(--accent)]" style={{ width: `${(phase === "play" ? left / SECS : 0) * 100}%` }} /></div>

      <div role="listbox" aria-label="Code lines" className="mt-6 border-[3px] border-white" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
        {s.lines.map((l, i) => {
          const isPick = pick === i, isBug = phase === "reveal" && i === s.bug;
          return (
            <button key={i} role="option" aria-selected={isPick} onClick={() => phase === "play" && setPick(i)} disabled={phase !== "play" && !isBug && !isPick}
              className="mono relative flex w-full touch-manipulation items-center gap-4 border-b border-white/15 px-4 py-3 text-left text-[clamp(12px,1.7vw,18px)] last:border-b-0"
              style={{ background: isBug ? "#2a8f4f" : isPick ? "#4d0b0b" : "transparent", borderLeft: isPick && phase === "play" ? "6px solid var(--accent)" : "6px solid transparent" }}>
              <span className="w-5 shrink-0 text-white/45">{i + 1}</span><span className="whitespace-pre-wrap break-all">{l || " "}</span>
              {isPick && phase === "play" && <span className="label ml-auto -skew-x-12 bg-[var(--accent)] px-2 py-0.5 text-[10px]">Your pick</span>}
              {isBug && <span className="label ml-auto -skew-x-12 bg-white px-2 py-0.5 text-[10px] text-[var(--ink)]">The bug</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {phase === "play" ? <><Btn dark onClick={() => lock()} disabled={pick === null}>Lock it in</Btn><span className="label text-white/50">Right or wrong, you get the reason in one sentence</span></> : (
          <div className="w-full"><p className="border-l-[6px] pl-3 text-[16px] leading-snug" style={{ borderColor: ok[ok.length - 1] ? "#2a8f4f" : "var(--accent)" }}><b>{ok[ok.length - 1] ? "Spot on. " : pick === null ? "Out of time. " : "Not that one. "}</b>{s.why}</p><div className="mt-4"><Btn dark onClick={next}>{r === ROUNDS - 1 ? "See the score" : "Next snippet →"}</Btn></div></div>
        )}
      </div>
    </div>
  );
}
