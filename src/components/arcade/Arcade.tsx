import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { ease } from "../../lib";
import { fmtLap, points, POLE_LAP, seasonTier, seasonTotal, Shell, useBests } from "./shared";

/* Paddock arcade: six quick games, each opens full screen. Bests stay in this browser (localStorage). */
const Qualifying = lazy(() => import("./Qualifying"));
const Penalty = lazy(() => import("./Penalty"));
const Strategist = lazy(() => import("./Strategist"));
const GuessFilm = lazy(() => import("./GuessFilm"));
const Engineer = lazy(() => import("./Engineer"));
const PitGame = lazy(() => import("./PitGame"));

type Id = "qual" | "pen" | "strat" | "film" | "eng" | "pit";
const R = "#D9100A", K = "#0b0b0c", V = "#7D22D6";
const GAMES: { id: Id; n: string; tag: string; title: string; text: string; badge?: string; dark?: boolean; wide?: boolean; art: ReactNode }[] = [
  { id: "qual", n: "01", tag: "Qualifying lap", title: "Beat your ghost", text: "Steer a small car round a poster-style circuit and race the ghost of your best lap. Three laps, sector colours, one fast one.", badge: "Star game", dark: true, wide: true, art: (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true"><path d="M60 100 C50 40 140 20 200 50 S300 40 340 70 S280 130 220 110 S90 140 60 100Z" fill="none" stroke="#2a2a2e" strokeWidth="26" /><path d="M60 100 C50 40 140 20 200 50 S300 40 340 70 S280 130 220 110 S90 140 60 100Z" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeDasharray="8 8" /><rect x="120" y="30" width="16" height="8" fill={R} transform="rotate(-18 128 34)" /><rect x="52" y="96" width="4" height="22" fill="#fff" /></svg>) },
  { id: "pen", n: "02", tag: "Penalty shootout", title: "Beat the keeper", text: "Pick a corner. The keeper remembers where you shoot, so five kicks cannot all go to the same corner.", badge: "Learns your habits", wide: true, art: (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true"><rect x="70" y="20" width="260" height="110" fill="none" stroke={K} strokeWidth="6" /><path d="M70 20 L330 130 M330 20 L70 130" stroke={K} strokeOpacity=".25" /><rect x="170" y="60" width="60" height="70" fill={V} /><circle cx="200" cy="128" r="12" fill={K} /><circle cx="104" cy="48" r="10" fill={R} /></svg>) },
  { id: "strat", n: "03", tag: "Race strategist", title: "Call the stop", text: "Tyre wear, rain and gaps. Five calls decide where you finish.", art: (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true"><rect x="20" y="10" width="360" height="130" fill="none" /><path d="M30 30 C150 30 200 40 260 100 S350 125 375 125" fill="none" stroke={R} strokeWidth="5" /><path d="M30 45 C200 50 300 85 375 90" fill="none" stroke={K} strokeWidth="3" strokeDasharray="8 7" /><rect x="220" y="10" width="60" height="130" fill={V} opacity=".18" /></svg>) },
  { id: "film", n: "04", tag: "Guess the film", title: "Sharpen up", text: "A poster from my films list starts blurred. Guess early for more points.", dark: true, art: (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true"><defs><filter id="bl"><feGaussianBlur stdDeviation="9" /></filter></defs><g filter="url(#bl)"><rect x="150" y="14" width="100" height="122" fill="#bbb" /><circle cx="200" cy="60" r="22" fill="#444" /><rect x="168" y="92" width="64" height="30" fill="#777" /></g></svg>) },
  { id: "eng", n: "05", tag: "Beat the engineer", title: "Spot the leak", text: "One line of short code is wrong. Tap it before the lights go out.", dark: true, art: (
    <svg viewBox="0 0 400 150" className="mono h-full w-full" aria-hidden="true" fontSize="14" fill="#ddd"><text x="30" y="30">1 X, y = load_laps()</text><rect x="20" y="40" width="360" height="26" fill="#4d0b0b" /><rect x="20" y="40" width="4" height="26" fill={R} /><text x="30" y="58">2 scaler = Scaler().fit(X)</text><text x="30" y="88">3 X = scaler.transform(X)</text><text x="30" y="116">4 split(X, y)</text></svg>) },
  { id: "pit", n: "06", tag: "Pit stop", title: "Four tyres", text: "Wait for the lights, then change all four tyres. Real crews take about two seconds.", dark: true, art: (
    <svg viewBox="0 0 400 150" className="h-full w-full" aria-hidden="true"><rect x="150" y="20" width="100" height="110" fill="#17171a" stroke="#fff" strokeOpacity=".4" strokeWidth="3" /><rect x="90" y="24" width="34" height="44" fill="#2a2a2e" stroke="#fff" strokeWidth="3" /><rect x="276" y="24" width="34" height="44" fill={R} stroke="#fff" strokeWidth="3" /><rect x="90" y="82" width="34" height="44" fill={R} stroke="#fff" strokeWidth="3" /><rect x="276" y="82" width="34" height="44" fill="#2a2a2e" stroke="#fff" strokeWidth="3" /></svg>) },
];

export default function Arcade() {
  const [open, setOpen] = useState<Id | null>(null);
  const [status, setStatus] = useState("");
  const b = useBests();
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = prev; };
  }, [open]);

  const g = GAMES.find((x) => x.id === open);
  const total = seasonTotal(b);
  const tower: { k: string; v: string; s: string; pts: number; purple?: boolean }[] = [
    { k: "Qualifying lap", v: b.qual ? fmtLap(b.qual) : "–", s: b.qual ? (b.qual <= POLE_LAP ? "pole lap" : "ghost saved") : `pole target ${fmtLap(POLE_LAP)}`, pts: points.qual(b.qual) },
    { k: "Penalty shootout", v: b.pen ? `${b.pen.goals} / 5` : "–", s: b.pen ? `${b.pen.won ? "won · " : ""}keeper learned ${b.pen.habits} habit${b.pen.habits === 1 ? "" : "s"}` : "not played yet", pts: points.pen(b.pen) },
    { k: "Race strategist", v: b.strat ? `P${b.strat.pos}` : "–", s: b.strat ? `5 calls · ${b.strat.runs} run${b.strat.runs === 1 ? "" : "s"}` : "not played yet", pts: points.strat(b.strat) },
    { k: "Guess the film", v: b.film ? `${b.film.pts} pts` : "–", s: b.film ? `guessed at ${b.film.avg.toFixed(1)} s` : "not played yet", pts: points.film(b.film) },
    { k: "Beat the engineer", v: b.eng ? `${b.eng.right} / 5` : "–", s: b.eng ? `level ${b.eng.level ?? 1} · ${b.eng.secs.toFixed(0)} s` : "not played yet", pts: points.eng(b.eng) },
    { k: "Pit stop", v: b.pit ? `${b.pit.toFixed(2)} s` : "–", s: b.pit ? "fastest lap colour" : "not played yet", pts: points.pit(b.pit), purple: !!b.pit },
  ];
  const reset = () => { try { localStorage.removeItem("aj-arcade"); localStorage.removeItem("aj-pit-best"); localStorage.removeItem("aj-qual-ghost"); localStorage.removeItem("aj-qual-sectors"); localStorage.removeItem("aj-eng-unlock"); window.dispatchEvent(new Event("aj-bests")); } catch { /* blocked */ } };

  return (
    <section id="arcade" className="relative bg-[var(--paper)] pb-20 text-[var(--ink)] md:pb-28" aria-label="Paddock arcade">
      <div className="chequer-strip h-[14px]" />
      <div className="gutter pt-14 md:pt-20"><div className="mx-auto max-w-[1300px]">
        <div className="label flex flex-col gap-1 sm:flex-row sm:justify-between"><span className="text-[var(--accent)]">Off track · The paddock</span><span className="text-[var(--ink)]/55">6 games · best results saved in this browser</span></div>
        <motion.h2 initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }} className="disp mt-4 text-[clamp(48px,9.5vw,150px)] leading-[0.9]">Paddock arcade</motion.h2>
        <p className="mt-4 max-w-[52ch] text-[clamp(16px,1.6vw,20px)] leading-relaxed text-[var(--ink)]/80">Six rounds, each under a minute. Every result earns season points, 25 down to 1 like a race, and they add up on the timing tower below.</p>

        <div className="mt-10 grid gap-8 md:grid-cols-12 md:gap-10">
          {GAMES.map((x, i) => (
            <motion.button key={x.id} onClick={() => { setStatus(""); setOpen(x.id); }} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-5%" }} transition={{ duration: 0.7, ease, delay: (i % 2) * 0.08 }}
              className={`group relative flex touch-manipulation flex-col border-[3px] border-[var(--ink)] bg-[var(--paper)] text-left transition-transform duration-300 hover:-translate-x-1 hover:-translate-y-1 ${x.wide ? "md:col-span-6" : "md:col-span-6 lg:col-span-3"}`} style={{ boxShadow: "8px 8px 0 var(--ink)" }} aria-label={`Play ${x.tag}`}>
              <div className={`relative h-[170px] overflow-hidden ${x.wide ? "md:h-[240px]" : ""} ${x.dark ? "bg-[var(--ink)]" : "bg-[var(--paper)]"}`}>{x.art}{x.badge && <span className="label absolute right-0 top-4 -skew-x-12 bg-[var(--accent)] px-3 py-1 text-white">{x.badge}</span>}</div>
              <div className="border-t-[3px] border-[var(--ink)] p-4 md:p-5">
                <div className="label text-[var(--accent)]">{x.n} · {x.tag}</div>
                <div className="disp mt-1 text-[clamp(22px,2.6vw,36px)] leading-none">{x.title}</div>
                <p className="mt-2 text-[14px] leading-snug text-[var(--ink)]/75">{x.text}</p>
                <span className="mono mt-3 inline-block text-[12px] font-semibold uppercase tracking-[0.08em] transition-transform group-hover:translate-x-1">Play →</span>
              </div>
            </motion.button>
          ))}
        </div>

        <div className="label mt-14 flex items-center justify-between"><span>Season · timing tower</span><span>{total > 0 ? `${total} / 150 pts · ${seasonTier(total)}` : "Not started"}</span></div>
        <ul className="mt-3 grid divide-y divide-white/15 border-[3px] border-[var(--ink)] bg-[var(--ink)] text-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-6 lg:divide-x">
          {tower.map((t) => (
            <li key={t.k} className="p-4 sm:border-b sm:border-white/15 lg:border-b-0"><div className="label text-white/55">{t.k}</div><div className="mono mt-2 text-[clamp(22px,2.4vw,32px)] font-semibold tabular-nums" style={{ color: t.purple ? "#B070FF" : undefined }}>{t.v}</div><div className="mono mt-1 text-[11px] text-white/50">{t.s}</div><div className="mono mt-2 text-[12px] text-[var(--accent)]">+{t.pts} pts</div></li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="mono text-[11px] text-[var(--ink)]/50">Your bests are stored only in this browser.</p>
          {total > 0 && <button onClick={reset} className="mono border-2 border-[var(--ink)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[var(--ink)] hover:text-white">Reset season</button>}
        </div>
      </div></div>

      <AnimatePresence>
        {g && (
          <Shell key={g.id} tag={`${g.n} · ${g.tag}`} status={status} dark={g.id === "qual" || g.id === "eng" || g.id === "pit"} onClose={close}>
            <Suspense fallback={<div className="label p-10">Loading…</div>}>
              {g.id === "qual" && <Qualifying setStatus={setStatus} />}
              {g.id === "pen" && <Penalty setStatus={setStatus} />}
              {g.id === "strat" && <Strategist setStatus={setStatus} />}
              {g.id === "film" && <GuessFilm setStatus={setStatus} />}
              {g.id === "eng" && <Engineer setStatus={setStatus} />}
              {g.id === "pit" && <PitGame setStatus={setStatus} />}
            </Suspense>
          </Shell>
        )}
      </AnimatePresence>
    </section>
  );
}
