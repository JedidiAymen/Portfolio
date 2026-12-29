import { useEffect, useMemo, useRef, useState } from "react";
import { reduced } from "../../lib";
import { Btn, readBests, saveBest, type GameProps } from "./shared";

/* Guess the film: a poster from the films section starts blurred and sharpens over ten seconds.
   The earlier you guess, the more points. A wrong guess costs 150. */
const FILMS = [
  { key: "ford-v-ferrari", title: "Ford v Ferrari", year: "2019" }, { key: "interstellar", title: "Interstellar", year: "2014" },
  { key: "memento", title: "Memento", year: "2000" }, { key: "incendies", title: "Incendies", year: "2010" },
  { key: "se7en", title: "Se7en", year: "1995" }, { key: "city-of-god", title: "City of God", year: "2002" },
  { key: "society-of-the-snow", title: "Society of the Snow", year: "2023" }, { key: "12-angry-men", title: "12 Angry Men", year: "1957" },
  { key: "scent-of-a-woman", title: "Scent of a Woman", year: "1992" }, { key: "rush", title: "Rush", year: "2013" },
  { key: "the-grand-budapest-hotel", title: "The Grand Budapest Hotel", year: "2014" },
];
const posters = import.meta.glob("../../assets/posters/*.{webp,jpg,jpeg,png}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const posterFor = (key: string) => Object.entries(posters).find(([p]) => p.split("/").pop()!.replace(/\.\w+$/, "") === key)?.[1];
const ROUNDS = 5, SECS = 10, MAXP = 1000, MINP = 100, WRONG = 150;

export default function GuessFilm({ setStatus }: GameProps) {
  const [order, setOrder] = useState(() => [...FILMS].sort(() => Math.random() - 0.5).slice(0, ROUNDS));
  const [r, setR] = useState(0);
  const [total, setTotal] = useState(0);
  const [t, setT] = useState(0);
  const [phase, setPhase] = useState<"play" | "reveal" | "done">("play");
  const [wrong, setWrong] = useState<string[]>([]);
  const [got, setGot] = useState<{ pts: number; ok: boolean } | null>(null);
  const [times, setTimes] = useState<number[]>([]);
  const t0 = useRef(performance.now()), raf = useRef(0), penalty = useRef(0);
  const film = order[r];
  const pts = Math.max(0, Math.round(MAXP - (MAXP - MINP) * Math.min(1, t / SECS)) - penalty.current);

  useEffect(() => { setStatus(phase === "done" ? `${total} pts` : `Round ${r + 1} / ${ROUNDS} · ${total} pts`); }, [r, total, phase, setStatus]);

  useEffect(() => {
    if (phase !== "play") return;
    t0.current = performance.now();
    const tick = () => {
      const e = (performance.now() - t0.current) / 1000; setT(e);
      if (e >= SECS + 2) { finish(null); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, r]);

  const finish = (guess: string | null) => {
    cancelAnimationFrame(raf.current);
    const e = (performance.now() - t0.current) / 1000;
    const ok = guess === film.key, p = ok ? Math.max(0, Math.round(MAXP - (MAXP - MINP) * Math.min(1, e / SECS)) - penalty.current) : 0;
    setGot({ pts: p, ok }); setTotal((x) => x + p); setTimes((a) => [...a, e]); setPhase("reveal");
  };
  const guess = (key: string) => {
    if (phase !== "play") return;
    if (key === film.key) finish(key);
    else { penalty.current += WRONG; setWrong((w) => [...w, key]); }
  };
  const next = () => {
    if (r === ROUNDS - 1) {
      setPhase("done");
      const prev = readBests().film, avg = times.reduce((a, b) => a + b, 0) / (times.length || 1);
      if (!prev || total > prev.pts) saveBest("film", { pts: total, avg });
    } else { setR(r + 1); penalty.current = 0; setWrong([]); setGot(null); setT(0); setPhase("play"); }
  };
  const again = () => { setOrder([...FILMS].sort(() => Math.random() - 0.5).slice(0, ROUNDS)); setR(0); setTotal(0); setTimes([]); penalty.current = 0; setWrong([]); setGot(null); setT(0); setPhase("play"); };

  const sharp = phase === "play" ? Math.min(1, t / SECS) : 1;
  const blur = reduced() ? (phase === "play" ? 14 : 0) : 30 * (1 - sharp) ** 1.4;
  const shuffled = useMemo(() => [...FILMS].sort((a, b) => a.title.localeCompare(b.title)), []);

  if (phase === "done") {
    const avg = times.reduce((a, b) => a + b, 0) / (times.length || 1);
    return (
      <div className="gutter mx-auto max-w-[760px] py-14 text-center">
        <div className="label text-[var(--accent)]">Five posters done</div>
        <h2 className="disp mt-3 text-[clamp(52px,11vw,130px)] leading-[0.9]">{total} pts</h2>
        <p className="mono mt-4 text-[13px] text-[var(--ink)]/65">Average guess at {avg.toFixed(1)} s · best saved in this browser</p>
        <div className="mt-8"><Btn onClick={again}>Go again</Btn></div>
      </div>
    );
  }

  return (
    <div className="grid min-h-full md:grid-cols-[minmax(280px,40%)_1fr]">
      <div className="relative flex flex-col items-center justify-center bg-[var(--ink)] p-6 md:p-10">
        <div className="relative aspect-[2/3] w-full max-w-[340px] overflow-hidden border-[3px] border-white" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
          <img src={posterFor(film.key)} alt={phase === "reveal" ? `${film.title} poster` : "Blurred film poster"} className="h-full w-full object-cover" style={{ filter: `blur(${blur}px)`, transform: `scale(${1 + blur / 120})` }} />
        </div>
        <div className="mt-6 w-full max-w-[340px]"><div className="mono mb-1 flex justify-between text-[11px] uppercase tracking-[0.12em] text-white/60"><span>Sharpness</span><span>{Math.round(sharp * 100)} %</span></div><div className="h-3 bg-white/15"><div className="h-full bg-[var(--accent)]" style={{ width: `${sharp * 100}%` }} /></div></div>
      </div>

      <div className="gutter py-8">
        <div className="label text-[var(--accent)]">One of the films I rate highly</div>
        <div className="disp mt-2 text-[clamp(44px,8vw,110px)] leading-[0.9] tabular-nums">{phase === "reveal" ? (got?.ok ? `+${got.pts}` : "0") : pts}<span className="text-[0.35em]"> pts</span></div>
        <div className="label mt-2 text-[var(--ink)]/60">{phase === "play" ? `Points drop every second · ${t.toFixed(1)} s` : got?.ok ? "Guessed" : "Time ran out"}</div>

        <div className="mt-10 label text-[var(--ink)]/60">Pick the film</div>
        <div className="mt-3 flex flex-wrap gap-3">
          {shuffled.map((f) => {
            const isWrong = wrong.includes(f.key), isRight = phase === "reveal" && f.key === film.key;
            return (
              <button key={f.key} onClick={() => guess(f.key)} disabled={phase !== "play" || isWrong}
                className="mono touch-manipulation border-[3px] border-[var(--ink)] px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.06em] transition-transform enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5"
                style={{ boxShadow: "4px 4px 0 var(--ink)", background: isRight ? "var(--accent)" : "var(--paper)", color: isRight ? "#fff" : undefined, opacity: isWrong ? 0.3 : 1, textDecoration: isWrong ? "line-through" : undefined }}>{f.title}</button>
            );
          })}
        </div>

        <div className="mt-8 border-[3px] border-[var(--ink)] p-4 text-[15px]" style={{ boxShadow: "6px 6px 0 var(--ink)" }}>
          {phase === "play" ? <><b>After you guess:</b> the poster snaps sharp and shows the title and year, then the next round. A wrong pick costs {WRONG} points.</> : (
            <><b>{film.title}</b> <span className="mono text-[12px] text-[var(--ink)]/60">{film.year}</span><div className="mt-3"><Btn onClick={next}>{r === ROUNDS - 1 ? "See the score" : "Next round →"}</Btn></div></>
          )}
        </div>
      </div>
    </div>
  );
}
