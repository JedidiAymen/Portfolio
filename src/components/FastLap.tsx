import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { awards, capabilities, experience, profile, projects } from "../data";
import { briefs } from "../briefs";
import { stories } from "../stories";
import { ease } from "../lib";

/* The 30-second version of the whole site, for someone deciding quickly. Everything comes from data.ts. */
const TOP = ["smart-capex", "sentinel", "f1lab"];

export default function FastLap({ open, onClose, onOpenProject }: { open: boolean; onClose: () => void; onOpenProject: (slug: string) => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const top = TOP.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean);
  const podiums = awards.filter((a) => ["1st", "2nd", "3rd"].includes(a.place));

  return (
    <AnimatePresence>
      {open && (
        <motion.div data-lenis-prevent role="dialog" aria-label="Fast lap, the 30 second version" className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--paper)] text-[var(--ink)]"
          initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.7, ease }}>
          <div className="sticky top-0 z-10 flex items-center justify-between gutter border-b-[3px] border-[var(--ink)] bg-[var(--paper)] py-3">
            <span className="label -skew-x-12 bg-[var(--accent)] px-3 py-1 text-white">Fast lap · 30 seconds</span>
            <button onClick={onClose} className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:bg-[var(--accent)] hover:text-white">Close ✕</button>
          </div>
          <div className="relative h-[6px] bg-[var(--ink)]/10"><motion.div className="h-full bg-[var(--accent)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 30, ease: "linear" }} style={{ transformOrigin: "left" }} /></div>

          <div className="mx-auto max-w-[1200px] gutter pb-20 pt-10 md:pt-14">
            <div className="label text-[var(--accent)]">The short version, for a quick decision</div>
            <h2 className="disp mt-3 text-[clamp(40px,7vw,104px)] leading-[0.92]">{profile.name}</h2>
            <p className="mt-3 text-[clamp(20px,2.2vw,30px)]">{profile.role} · {profile.focus} · {profile.location}</p>

            <div className="mt-8 flex flex-col gap-4 border-[3px] border-[var(--ink)] bg-[var(--accent)] p-5 text-white md:flex-row md:items-center md:justify-between md:p-7" style={{ boxShadow: "8px 8px 0 var(--ink)" }}>
              <div><div className="label opacity-80">Next stint · open to work</div><div className="disp mt-1 text-[clamp(24px,3vw,42px)] leading-[1]">6-month PFE, starting 2027</div><p className="mt-2 max-w-[56ch] text-[15px] opacity-90">End-of-studies internship in AI or software engineering. Final year at ENSI, Tunisia.</p></div>
              <a href={`mailto:${profile.email}?subject=Internship`} className="mono shrink-0 border-[3px] border-white bg-[var(--ink)] px-5 py-3 text-center text-[13px] font-semibold uppercase tracking-[0.08em] hover:bg-white hover:text-[var(--ink)]">Email me →</a>
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-[1.35fr_1fr] md:gap-14">
              <section>
                <div className="label mb-4 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[var(--ink)]" />Three projects to look at</div>
                <ol className="grid gap-4">
                  {top.map((p, i) => (
                    <li key={p.slug}>
                      <button onClick={() => { onClose(); setTimeout(() => onOpenProject(p.slug), 500); }} className="group block w-full border-[3px] border-[var(--ink)] bg-[var(--paper)] p-5 text-left transition-[box-shadow,transform] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--accent)]">
                        <div className="flex flex-wrap items-center gap-3"><span className="mono text-[12px] text-[var(--accent)]">0{i + 1}</span><span className="disp text-[clamp(22px,2.4vw,32px)] leading-none">{p.title}</span>{p.award && <span className="label -skew-x-12 bg-[var(--accent)] px-2 py-0.5 text-[10px] text-white">{p.award}</span>}<span className="mono ml-auto text-[12px] opacity-0 transition-opacity group-hover:opacity-100">open ↗</span></div>
                        <p className="mt-2 text-[15px] leading-snug text-[var(--ink)]/80">{stories[p.slug]?.tagline}</p>
                        <p className="mt-2 text-[14px] leading-snug text-[var(--ink)]/65">{briefs[p.slug]?.result}</p>
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
              <div className="grid content-start gap-10">
                <section>
                  <div className="label mb-4 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[var(--ink)]" />Skills</div>
                  <ul className="grid gap-4">{capabilities.map((c) => (
                    <li key={c.title}><div className="disp text-[18px] leading-none">{c.title}</div><div className="mt-2 flex flex-wrap gap-1.5">{c.tools.slice(0, 5).map((t) => <span key={t} className="mono border-2 border-[var(--ink)]/70 px-2 py-0.5 text-[11px]">{t}</span>)}</div></li>
                  ))}</ul>
                </section>
                <section>
                  <div className="label mb-4 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[var(--ink)]" />Proof</div>
                  <ul className="grid gap-2">{podiums.map((a) => (
                    <li key={a.what} className="flex items-baseline gap-3 border-t-[3px] border-[var(--ink)] pt-2"><span className="disp w-10 text-[20px]" style={{ color: a.place === "1st" ? "var(--accent)" : "var(--ink)" }}>{a.place}</span><span className="text-[15px]">{a.what}<span className="block text-[13px] opacity-60">{a.detail}</span></span></li>
                  ))}</ul>
                </section>
                <section>
                  <div className="label mb-4 flex items-center gap-3"><span className="inline-block h-[3px] w-10 bg-[var(--ink)]" />Right now</div>
                  <ul className="grid gap-2 text-[15px]">{experience.slice(0, 2).map((e) => <li key={e.title + e.where}><b>{e.title}</b>, {e.where}<span className="mono block text-[12px] opacity-60">{e.when}</span></li>)}</ul>
                </section>
              </div>
            </div>

            <div className="mt-14 flex flex-wrap gap-3 border-t-[3px] border-[var(--ink)] pt-8">
              <a href={`mailto:${profile.email}`} className="mono border-[3px] border-[var(--ink)] bg-[var(--accent)] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)] hover:-translate-y-0.5">{profile.email}</a>
              <a href={profile.github} target="_blank" rel="noreferrer" className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:-translate-y-0.5">GitHub ↗</a>
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:-translate-y-0.5">LinkedIn ↗</a>}
              <a href={`mailto:${profile.email}?subject=CV request`} className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:-translate-y-0.5">Ask for my CV</a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
