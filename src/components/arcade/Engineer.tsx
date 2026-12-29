import { useEffect, useRef, useState } from "react";
import { store } from "../../lib";
import { Btn, readBests, saveBest, type GameProps } from "./shared";

/* Beat the engineer: five short snippets, one bug each, in three levels. Tap the wrong line and lock it in.
   A hint narrows the choice to three lines but makes that round worth half a light. Level 2 and 3 unlock by scoring 4 of 5. */
type Snip = { says: string; lines: string[]; bug: number; why: string; fix: string };
const L1: Snip[] = [
  { says: "Every run adds to the last one.", bug: 0, lines: ["def add_stop(stop, stops=[]):", "    stops.append(stop)", "    return stops", "", "a = add_stop('lap 12')", "b = add_stop('lap 30')"], why: "A default list is created once and shared by every call, so the second call sees the first call's stop.", fix: "def add_stop(stop, stops=None):" },
  { says: "The average looks low.", bug: 2, lines: ["def mean_pace(times):", "    total = sum(times)", "    return total / len(times) - 1", "", "print(mean_pace([92.1, 91.8, 92.4]))", ""], why: "The minus one is applied after the division, so every result is a second too low. The mean is just total divided by count.", fix: "    return total / len(times)" },
  { says: "It skips the last lap.", bug: 1, lines: ["laps = [88.2, 87.9, 88.4, 87.7]", "for i in range(len(laps) - 1):", "    print(i + 1, laps[i])", "", "best = min(laps)", "print(best)"], why: "range(len(laps) - 1) stops one early, so the last lap is never printed.", fix: "for i in range(len(laps)):" },
  { says: "It crashed on the third stint.", bug: 2, lines: ["stints = {'soft': 12, 'medium': 20}", "for tyre in ['soft', 'medium', 'hard']:", "    print(tyre, stints[tyre])", "", "total = sum(stints.values())", "print(total)"], why: "The loop asks for 'hard', which is not in the dictionary, so it raises a KeyError.", fix: "    print(tyre, stints.get(tyre, 0))" },
  { says: "It never stops.", bug: 1, lines: ["lap = 0", "while lap < 5:", "    print('lap', lap)", "    time.sleep(1)", "", "print('done')"], why: "lap never changes inside the loop, so the condition stays true forever.", fix: "    lap += 1  # inside the loop" },
];
const L2: Snip[] = [
  { says: "The score looks too good.", bug: 1, lines: ["X, y = load_laps()", "scaler = StandardScaler().fit(X)", "X = scaler.transform(X)", "X_tr, X_te, y_tr, y_te = train_test_split(X, y)", "model = LGBMRegressor().fit(X_tr, y_tr)", "print(model.score(X_te, y_te))"], why: "The scaler learned from the test rows before the split, so test information leaked into training.", fix: "scaler = StandardScaler().fit(X_tr)  # after the split" },
  { says: "Next season's laps are in the training set.", bug: 1, lines: ["laps = load_season_laps()", "tr, te = train_test_split(laps, shuffle=True)", "model.fit(tr.X, tr.y)", "print(model.score(te.X, te.y))", "", "# forecasting the next race"], why: "Shuffling a time series mixes future laps into training. Split by date so every test lap comes after the training laps.", fix: "tr, te = laps[:cut], laps[cut:]" },
  { says: "It is only right on data it has seen.", bug: 2, lines: ["X_tr, X_te, y_tr, y_te = train_test_split(X, y)", "model = Ridge().fit(X_tr, y_tr)", "pred = model.predict(X_tr)", "err = mean_absolute_error(y_tr, pred)", "print(f'MAE {err:.2f}')", "print('ready to ship')"], why: "The model is scored on the rows it trained on, which says nothing about new data.", fix: "pred = model.predict(X_te)" },
  { says: "Missing values come from the future.", bug: 1, lines: ["df = load_laps()", "df = df.fillna(df.mean())", "train, test = split_by_date(df)", "model.fit(train.X, train.y)", "print(model.score(test.X, test.y))", ""], why: "The mean is taken over every row, test rows included, before the split. Compute it on the training rows only.", fix: "df = df.fillna(train.mean())  # after the split" },
  { says: "The team feature knows the result.", bug: 1, lines: ["df = load_races()", "df['team_avg'] = df.groupby('team').points.transform('mean')", "train, test = split_by_date(df)", "model.fit(train[['team_avg']], train.points)", "print(model.score(test[['team_avg']], test.points))", ""], why: "The team average includes the test races' own points, so the feature already contains the answer.", fix: "# build team_avg from the training rows only" },
];
const L3: Snip[] = [
  { says: "99% accurate, and it never sees a crash.", bug: 4, lines: ["y = df['crash']   # 1 in 100 laps", "X_tr, X_te, y_tr, y_te = train_test_split(X, y)", "model = Forest().fit(X_tr, y_tr)", "pred = model.predict(X_te)", "print(accuracy_score(y_te, pred))", ""], why: "With 99 non-crashes in 100, always predicting no crash scores 99%. Accuracy hides it. Use recall or F1 for the rare class.", fix: "print(recall_score(y_te, pred))" },
  { says: "It knows the winner before the race.", bug: 0, lines: ["X = df[['grid', 'pace', 'finish_pos']]", "y = df['won']", "X_tr, X_te, y_tr, y_te = split(X, y)", "model = Forest().fit(X_tr, y_tr)", "print(model.score(X_te, y_te))", ""], why: "finish_pos is only known after the race, so it leaks the answer into the features.", fix: "X = df[['grid', 'pace']]" },
  { says: "The same race is in both sets.", bug: 0, lines: ["tr, te = train_test_split(laps, test_size=0.2)", "model.fit(tr.X, tr.y)", "print(model.score(te.X, te.y))", "", "# laps from one race share conditions", ""], why: "Laps from one race share weather and track state, so a random lap split puts near-copies in both sets. Split by race.", fix: "tr, te = group_split(laps, groups=laps.race)" },
  { says: "The error is tiny, suspiciously.", bug: 4, lines: ["y = np.log(df['lap_time'])", "model = Ridge().fit(X_tr, np.log(y_tr))", "pred = model.predict(X_te)", "", "print(mean_absolute_error(y_te, pred))", ""], why: "The predictions are in log units, but they are compared to the real scale without converting back, so the number means nothing.", fix: "print(mean_absolute_error(y_te, np.exp(pred)))" },
  { says: "I tuned it on the test set.", bug: 1, lines: ["best = None", "for p in grid: score = fit(p).score(X_te, y_te); best = max(best, score)", "model = fit(best_params)", "print(model.score(X_te, y_te))", "", ""], why: "Choosing settings by test score makes the final test score optimistic. Pick settings on a validation set and keep the test set for the end.", fix: "score = fit(p).score(X_val, y_val)" },
];
const LEVELS = [L1, L2, L3], NAMES = ["Basic bugs", "Data leaks", "Metric mistakes"];
const ROUNDS = 5, SECS = 12, UNLOCK = "aj-eng-unlock";
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export default function Engineer({ setStatus }: GameProps) {
  const [level, setLevel] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState(() => store.get<number>(UNLOCK, 1));
  const [deck, setDeck] = useState<Snip[]>([]);
  const [r, setR] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [phase, setPhase] = useState<"play" | "reveal" | "done">("play");
  const [left, setLeft] = useState(SECS);
  const [score, setScore] = useState<number[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const t0 = useRef(performance.now()), raf = useRef(0);
  const s = deck[r];

  const start = (lv: number) => { setLevel(lv); setDeck(shuffle(LEVELS[lv]).slice(0, ROUNDS)); setR(0); setPick(null); setScore([]); setUsed([]); setHint(false); setLeft(SECS); setPhase("play"); };
  // narrow to three lines: the bug and two neighbours (clamped)
  const window3 = s ? (() => { const a = Math.max(0, Math.min(s.lines.length - 3, s.bug - 1)); return [a, a + 1, a + 2]; })() : [];

  const lock = (timeout = false) => {
    cancelAnimationFrame(raf.current);
    const right = !timeout && pick === s.bug, took = Math.min(SECS, (performance.now() - t0.current) / 1000);
    setScore((a) => [...a, right ? (hint ? 0.5 : 1) : 0]); setUsed((a) => [...a, took]); setPhase("reveal");
  };
  useEffect(() => {
    if (phase !== "play" || level === null) return;
    t0.current = performance.now();
    const tick = () => { const e = (performance.now() - t0.current) / 1000; setLeft(Math.max(0, SECS - e)); if (e >= SECS) lock(true); else raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, r, level]);

  const right = score.reduce((a, b) => a + b, 0), total = used.reduce((a, b) => a + b, 0);
  useEffect(() => { setStatus(level === null ? "Choose a level" : phase === "done" ? `${right} / ${ROUNDS}` : `Level ${level + 1} · ${right} lights · ${left.toFixed(1)} s left`); }, [level, right, left, phase, setStatus]);

  const next = () => {
    if (r === ROUNDS - 1) {
      setPhase("done");
      const prev = readBests().eng, lv = (level ?? 0) + 1;
      if (right >= 4 && lv < 3 && unlocked <= lv) { setUnlocked(lv + 1); store.set(UNLOCK, lv + 1); }
      const better = !prev || lv > (prev.level ?? 1) || (lv === (prev.level ?? 1) && (right > prev.right || (right === prev.right && total < prev.secs)));
      if (better) saveBest("eng", { right, secs: total, level: lv });
    } else { setR(r + 1); setPick(null); setHint(false); setPhase("play"); setLeft(SECS); }
  };

  const Lights = ({ big }: { big?: boolean }) => (
    <div className="flex gap-2" aria-label={`${right} of ${ROUNDS} lights`}>{Array.from({ length: ROUNDS }, (_, i) => { const v = score[i]; return <span key={i} className={`rounded-full border-[3px] border-white ${big ? "h-10 w-10" : "h-8 w-8 md:h-9 md:w-9"}`} style={{ background: v === 1 ? "var(--accent)" : v === 0.5 ? "linear-gradient(90deg,var(--accent) 50%,#1d1d21 50%)" : v === 0 ? "#fff" : "#1d1d21" }} />; })}</div>
  );

  if (level === null) {
    return (
      <div className="gutter mx-auto max-w-[900px] py-12 text-white">
        <div className="label text-[var(--accent)]">The engineer says</div>
        <h2 className="disp mt-2 text-[clamp(30px,5vw,60px)] leading-[0.95]">Find the bug before the lights go out</h2>
        <p className="mt-3 max-w-[52ch] text-[16px] text-white/75">Five snippets, 12 seconds each. Tap the wrong line, lock it in, and get the reason. A hint narrows the choice to three lines but is worth half a light. Score 4 of 5 to unlock the next level.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {NAMES.map((n, i) => { const open = i + 1 <= unlocked; return (
            <button key={n} disabled={!open} onClick={() => start(i)} className="touch-manipulation border-[3px] border-white p-5 text-left transition-transform enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5 disabled:opacity-40" style={{ boxShadow: open ? "6px 6px 0 var(--accent)" : "none" }}>
              <div className="label text-[var(--accent)]">Level {i + 1}</div><div className="disp mt-1 text-[24px] leading-none">{n}</div>
              <div className="mono mt-3 text-[12px] text-white/60">{open ? "Play" : "Locked · score 4 of 5 on the level before"}</div>
            </button>); })}
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="gutter mx-auto max-w-[760px] py-14 text-center text-white">
        <div className="label text-[var(--accent)]">Level {level + 1} · {NAMES[level]}</div>
        <h2 className="disp mt-3 text-[clamp(52px,11vw,130px)] leading-[0.9]">{right} / {ROUNDS}</h2>
        <div className="mt-6 flex justify-center"><Lights big /></div>
        <p className="mono mt-4 text-[13px] text-white/60">{total.toFixed(1)} s on the clock · best saved in this browser{right >= 4 && level < 2 ? " · next level unlocked" : ""}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4"><Btn dark onClick={() => start(level)}>Go again</Btn>{right >= 4 && level < 2 && <Btn dark onClick={() => start(level + 1)}>Level {level + 2} →</Btn>}<Btn dark onClick={() => setLevel(null)}>Levels</Btn></div>
      </div>
    );
  }

  return (
    <div className="gutter mx-auto max-w-[1100px] py-8 text-white">
      <div className="flex items-start justify-between gap-4">
        <div><div className="label text-[var(--accent)]">The engineer says · Level {level + 1}</div><h2 className="disp mt-2 text-[clamp(26px,4.4vw,56px)] leading-[0.95]">“{s.says}”</h2><p className="mt-2 text-[15px] text-white/65">One line is wrong. Tap it, then lock it in.</p></div>
        <Lights />
      </div>
      <div className="mt-3 h-2 bg-white/15"><div className="h-full bg-[var(--accent)]" style={{ width: `${(phase === "play" ? left / SECS : 0) * 100}%` }} /></div>

      <div role="listbox" aria-label="Code lines" className="mt-6 border-[3px] border-white" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
        {s.lines.map((l, i) => {
          const isPick = pick === i, isBug = phase === "reveal" && i === s.bug, dim = hint && phase === "play" && !window3.includes(i);
          return (
            <button key={i} role="option" aria-selected={isPick} onClick={() => phase === "play" && !dim && setPick(i)} disabled={phase !== "play" && !isBug && !isPick}
              className="mono relative flex w-full touch-manipulation items-center gap-4 border-b border-white/15 px-4 py-3 text-left text-[clamp(12px,1.7vw,18px)] last:border-b-0"
              style={{ background: isBug ? "#2a8f4f" : isPick ? "#4d0b0b" : "transparent", borderLeft: isPick && phase === "play" ? "6px solid var(--accent)" : "6px solid transparent", opacity: dim ? 0.25 : 1 }}>
              <span className="w-5 shrink-0 text-white/45">{i + 1}</span><span className="whitespace-pre-wrap break-all">{l || " "}</span>
              {isPick && phase === "play" && <span className="label ml-auto -skew-x-12 bg-[var(--accent)] px-2 py-0.5 text-[10px]">Your pick</span>}
              {isBug && <span className="label ml-auto -skew-x-12 bg-white px-2 py-0.5 text-[10px] text-[var(--ink)]">The bug</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {phase === "play" ? (<><Btn dark onClick={() => lock()} disabled={pick === null}>Lock it in</Btn><button onClick={() => { setHint(true); if (pick !== null && !window3.includes(pick)) setPick(null); }} disabled={hint} className="mono touch-manipulation border-2 border-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] disabled:opacity-40">Hint · half a light</button><span className="label text-white/50">Right or wrong, you get the reason in one sentence</span></>) : (
          <div className="w-full">
            <p className="border-l-[6px] pl-3 text-[16px] leading-snug" style={{ borderColor: score[score.length - 1] ? "#2a8f4f" : "var(--accent)" }}><b>{score[score.length - 1] ? (hint ? "Right, with a hint. " : "Spot on. ") : pick === null ? "Out of time. " : "Not that one. "}</b>{s.why}</p>
            <div className="mono mt-3 grid gap-1 text-[13px]"><span className="text-white/50">Fixed line</span><span className="border-l-[6px] border-[#2a8f4f] bg-white/5 px-3 py-2">{s.fix}</span></div>
            <div className="mt-4"><Btn dark onClick={next}>{r === ROUNDS - 1 ? "See the score" : "Next snippet →"}</Btn></div>
          </div>
        )}
      </div>
    </div>
  );
}
