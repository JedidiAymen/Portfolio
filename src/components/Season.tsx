import { motion } from "framer-motion";
import { ease } from "../lib";

/* The season so far, as a calendar of rounds. Years only, because the repo gives no finer dates for the competitions. */
type Round = { year: string; title: string; detail: string; chip: string; tone: "win" | "podium" | "live" | "plain" };
const ROUNDS: Round[] = [
  { year: "2026", title: "Orange Summer Challenge", detail: "Smart CapEx, Orange Digital Center", chip: "P1", tone: "win" },
  { year: "2026", title: "IndabaX Tunisia", detail: "SENTINEL, AI-agent security", chip: "P1", tone: "win" },
  { year: "2026", title: "Sup'Com competition", detail: "AIGOAT, compact vision model", chip: "P2", tone: "podium" },
  { year: "2026", title: "Kaggle, private F1", detail: "Penalty Kick ensemble", chip: "0.89957", tone: "plain" },
  { year: "2026", title: "TuniHack hackathon", detail: "AI Smart Checkout", chip: "Entered", tone: "plain" },
  { year: "Jul 2026 – now", title: "AI & software intern", detail: "Orange Digital Center", chip: "On track", tone: "live" },
  { year: "Jun 2026 – now", title: "Research intern", detail: "LARODEC, ENSI · AnsibleGuard", chip: "On track", tone: "live" },
];
const CHIP = { win: "bg-[var(--accent)] text-white", podium: "bg-[var(--ink)] text-white", live: "border-[3px] border-[var(--ink)] text-[var(--ink)]", plain: "border-[3px] border-[var(--ink)]/40 text-[var(--ink)]/80" };

export default function Season() {
  return (
    <section id="season" className="gutter pb-24 pt-10 md:pb-36 md:pt-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="label mb-6 flex flex-col gap-1 pr-24 sm:flex-row sm:justify-between sm:pr-0"><span className="text-[var(--accent)]">Season calendar · 2026</span><span className="tnum text-[var(--mist)]">{String(ROUNDS.length + 1).padStart(2, "0")} rounds</span></div>
        <h2 className="disp mb-10 text-[clamp(44px,7vw,104px)] leading-[0.9]">The season<br />so far</h2>
        <ol className="border-b-[3px] border-[var(--ink)]">
          {ROUNDS.map((r, i) => (
            <motion.li key={r.title} initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-6%" }} transition={{ duration: 0.6, ease, delay: Math.min(i, 4) * 0.05 }}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-t-[3px] border-[var(--ink)] py-5 md:grid-cols-[72px_150px_1fr_auto] md:gap-8">
              <span className="mono tnum text-[13px] text-[var(--accent)]">R{String(i + 1).padStart(2, "0")}</span>
              <span className="mono order-last col-span-3 text-[12px] opacity-60 md:order-none md:col-span-1">{r.year}</span>
              <span><span className="disp text-[clamp(20px,2.6vw,36px)] leading-[1]">{r.title}</span><span className="mt-1 block text-[14px] opacity-70">{r.detail}</span></span>
              <span className={`label -skew-x-12 px-3 py-1.5 text-[11px] ${CHIP[r.tone]}`}>{r.chip}</span>
            </motion.li>
          ))}
          <motion.li initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}
            className="relative overflow-hidden border-t-[3px] border-[var(--ink)] bg-[var(--accent)] p-6 text-white md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div><div className="label opacity-80">Next round · 2027</div><div className="disp mt-2 text-[clamp(28px,4.4vw,64px)] leading-[0.95]">6-month PFE</div><p className="mt-2 max-w-[48ch] text-[15px] opacity-90">End-of-studies internship in AI or software engineering. Graduating from ENSI in 2027, and open to work now.</p></div>
              <div className="flex items-center gap-3" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <span key={k} className="h-9 w-9 rounded-full border-[3px] border-white bg-[var(--ink)] md:h-12 md:w-12" style={{ animation: "lampBlink 2.4s steps(1) infinite", animationDelay: `${k * 0.25}s` }} />)}</div>
            </div>
          </motion.li>
        </ol>
      </div>
    </section>
  );
}
