import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { ease } from "../lib";

/* Off track: F1, films, books. The films are the ones rated 4.5 stars and liked.
   Each card is drawn artwork; drop an official poster named after the film key into
   src/assets/posters and it replaces the drawing (see the README there). */
const R = "#D9100A", K = "#0b0b0c", P = "#F4F2EE", V = "#7D22D6";

const posters = import.meta.glob("../assets/posters/*.{webp,jpg,jpeg,png}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const posterFor = (key: string) => Object.entries(posters).find(([path]) => path.split("/").pop()!.replace(/\.\w+$/, "") === key)?.[1];

type Film = { key: string; title: string; year: string; bg: string; fg: string; art: ReactNode; rating?: string; liked?: boolean };
const NEW_RATING: Record<string, string> = { incendies: "4.5", "scent-of-a-woman": "4", rush: "4.5", "the-grand-budapest-hotel": "4.2" };
const FILMS: Film[] = [
  { key: "ford-v-ferrari", title: "Ford v Ferrari", year: "2019", bg: R, fg: P, art: (
    <g><ellipse cx="100" cy="120" rx="74" ry="46" fill="none" stroke={P} strokeWidth="26" strokeDasharray="12 12" /><ellipse cx="100" cy="120" rx="74" ry="46" fill="none" stroke={R} strokeWidth="26" strokeDasharray="12 12" strokeDashoffset="12" />
      <ellipse cx="100" cy="120" rx="74" ry="46" fill="none" stroke={K} strokeWidth="18" /><circle cx="174" cy="120" r="6" fill={P} />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={16 + i * 24} y="200" width="12" height="12" fill={i % 2 ? P : K} />)}{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={16 + i * 24} y="212" width="12" height="12" fill={i % 2 ? K : P} />)}</g>) },
  { key: "interstellar", title: "Interstellar", year: "2014", bg: K, fg: P, art: (
    <g fill="none" stroke={P}>{[30, 52, 74].map((r, i) => <ellipse key={r} cx="100" cy="120" rx={r * 1.5} ry={r * 0.6} strokeWidth="2" opacity={0.9 - i * 0.2} transform="rotate(-18 100 120)" />)}<circle cx="100" cy="120" r="14" fill={P} stroke="none" /><circle cx="168" cy="96" r="5" fill={R} stroke="none" /></g>) },
  { key: "memento", title: "Memento", year: "2000", bg: P, fg: K, art: (
    <g><rect x="40" y="50" width="120" height="140" fill="#fff" stroke={K} strokeWidth="4" /><rect x="52" y="62" width="96" height="86" fill={K} />
      {["5", "4", "3", "2", "1"].map((n, i) => <text key={n} x={62 + i * 18} y="170" className="mono" fontSize="16" fontWeight="700" fill={i === 4 ? R : K}>{n}</text>)}<path d="M62 118 L138 118" stroke={R} strokeWidth="4" /></g>) },
  { key: "incendies", title: "Incendies", year: "2010", bg: V, fg: "#fff", art: (
    <g><circle cx="100" cy="112" r="46" fill="none" stroke={P} strokeWidth="3" /><circle cx="100" cy="112" r="26" fill="none" stroke={P} strokeWidth="3" opacity=".6" /><circle cx="100" cy="112" r="7" fill={R} /><path d="M20 190 H180" stroke={P} strokeWidth="3" /></g>) },
  { key: "scent-of-a-woman", title: "Scent of a Woman", year: "1992", bg: K, fg: P, art: (
    <g><path d="M60 190 L60 90 Q60 50 100 50 Q140 50 140 90 L140 190" fill="none" stroke={P} strokeWidth="6" /><circle cx="100" cy="112" r="10" fill={R} /></g>) },
  { key: "rush", title: "Rush", year: "2013", bg: R, fg: P, art: (
    <g><path d="M30 180 L90 60 H120 L70 180 Z" fill={P} /><path d="M100 180 L160 60 H180 L130 180 Z" fill={K} /></g>) },
  { key: "the-grand-budapest-hotel", title: "The Grand Budapest Hotel", year: "2014", bg: P, fg: K, art: (
    <g><rect x="50" y="70" width="100" height="110" fill={R} /><rect x="86" y="30" width="28" height="40" fill={K} />{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={62 + c * 30} y={84 + r * 30} width="16" height="20" fill={P} />))}</g>) },
  { key: "se7en", title: "Se7en", year: "1995", bg: K, fg: P, art: (
    <g>{Array.from({ length: 7 }).map((_, i) => <rect key={i} x={30 + i * 22} y="60" width="10" height="120" fill={i === 6 ? R : P} />)}</g>) },
  { key: "city-of-god", title: "City of God", year: "2002", bg: P, fg: K, art: (
    <g>{Array.from({ length: 5 }).flatMap((_, r) => Array.from({ length: 5 }, (_, c) => <rect key={`${r}${c}`} x={30 + c * 30} y={50 + r * 30} width="24" height="24" fill={K} opacity={0.25 + ((r * 3 + c * 5) % 4) * 0.25} />))}<circle cx="105" cy="115" r="16" fill={R} /></g>) },
  { key: "society-of-the-snow", title: "Society of the Snow", year: "2023", bg: P, fg: K, art: (
    <g><path d="M0 200 L70 70 L120 150 L150 100 L200 200 Z" fill={K} /><path d="M50 196 L78 150 L96 170 L112 140" fill="none" stroke={R} strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" /></g>) },
  { key: "12-angry-men", title: "12 Angry Men", year: "1957", bg: K, fg: P, art: (
    <g><ellipse cx="100" cy="120" rx="52" ry="22" fill="none" stroke={P} strokeWidth="2" opacity=".5" />{Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={100 + Math.cos(a) * 66} cy={120 + Math.sin(a) * 38} r="8" fill={i === 5 ? R : P} />; })}</g>) },
];

function Card({ f, i, big }: { f: Film; i: number; big?: boolean }) {
  const img = posterFor(f.key);
  return (
    <motion.li className={`group shrink-0 snap-start ${big ? "w-[min(78vw,330px)]" : "w-[min(52vw,200px)]"}`}
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-5%" }} transition={{ duration: 0.7, ease, delay: Math.min(i, 5) * 0.06 }}>
      <div className="relative aspect-[2/3] overflow-hidden transition-transform duration-500 [transition-timing-function:cubic-bezier(.76,0,.24,1)] group-hover:-translate-y-2 group-hover:-rotate-1"
        style={{ background: f.bg, color: f.fg, boxShadow: "8px 8px 0 rgba(0,0,0,.85)" }}>
        {img ? <img src={img} alt={`${f.title} poster`} loading="lazy" className="h-full w-full object-cover" /> : (
          <>
            <svg viewBox="0 0 200 300" className="absolute inset-0 h-full w-full" aria-hidden="true">{f.art}</svg>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div className={`disp leading-[0.95] ${big ? "text-[34px]" : "text-[18px]"}`}>{f.title}</div>
              <div className="mono mt-2 text-[11px] opacity-70">{f.year}</div>
            </div>
          </>
        )}
        <span className="mono absolute right-0 top-3 bg-[#0b0b0c] px-2.5 py-1 text-[11px] text-white" style={{ transform: "skewX(-8deg)" }}>{NEW_RATING[f.key] ?? "4.5"} ★{NEW_RATING[f.key] ? "" : " ♥"}</span>
      </div>
      {img && <div className="mt-3 text-[15px] font-medium">{f.title} <span className="mono text-[11px] opacity-60">{f.year}</span></div>}
    </motion.li>
  );
}

export default function OffTrack({ open }: { open: (s: string) => void }) {
  return (
    <section id="off-track" className="relative overflow-hidden py-24 md:py-36" style={{ background: "var(--accent)", color: "var(--ink)" }}>
      <div className="gutter">
        <div className="mx-auto max-w-[1200px]">
          <div className="label">Off track</div>
          <motion.h2 initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
            className="disp mt-4 text-[clamp(54px,9vw,132px)] leading-[0.9]">Outside<br />the car</motion.h2>

          <div className="mt-16 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
              <div className="label mb-4 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[#0b0b0c]" />01 · Formula 1</div>
              <p className="text-[clamp(26px,3vw,42px)] font-medium leading-[1.1] tracking-[-0.02em]">Usually, I'm watching a race with the timing screen open.</p>
              <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-[#0b0b0c]/80">It's also where F1LAB came from: the tools a strategist watches, rebuilt from public data, with every prediction graded against the simplest honest guess.</p>
              <button onClick={() => open("f1lab")} className="disp mt-7 inline-block bg-[#0b0b0c] px-6 py-3 text-[15px] text-white transition-transform hover:-translate-y-1" style={{ transform: "skewX(-8deg)" }}><span className="inline-block" style={{ transform: "skewX(8deg)" }}>Open F1LAB →</span></button>
            </motion.div>
            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-1">
              {[{ n: "02", k: "Books", t: "Designing Data-Intensive Applications", s: "What I'm reading these days." }, { n: "03", k: "Anime", t: "One Piece", s: "Waiting for the next chapter, as always." }].map((x, i) => (
                <motion.div key={x.k} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.1 }} className="border-t-[3px] border-[#0b0b0c] pt-4">
                  <div className="label">{x.n} · {x.k}</div>
                  <div className="disp mt-3 text-[clamp(22px,2.4vw,32px)] leading-[1]">{x.t}</div>
                  <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-[#0b0b0c]/75">{x.s}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="label mb-6 mt-24 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[#0b0b0c]" />04 · Films I rate highly and keep<span className="ml-auto hidden opacity-70 sm:block">Posters: Wikipedia, shown for identification</span></div>
        </div>
      </div>
      <ul className="gutter flex snap-x gap-6 overflow-x-auto pb-10 pt-2 [scrollbar-width:none] md:gap-8" data-lenis-prevent-wheel>
        <li aria-hidden="true" className="w-0 shrink-0 md:hidden" />
        {FILMS.map((f, i) => <Card key={f.key} f={f} i={i} big={i === 0} />)}
      </ul>
    </section>
  );
}
