import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Lightbulb } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { projects, type Project } from "@/data";
import { ease, reduced } from "@/lib";
import { gsap } from "@/scroll";
import { ROLE_ORDER, stackWhy } from "@/stackWhy";
import { stories } from "@/stories";
import { briefs } from "@/briefs";
import CapexStory from "./CapexStory";
import FlowDiagram from "./FlowDiagram";
import { LapList } from "./CapexStory";
import { FIGS } from "./ProjectFigs";
import { Frame } from "./Frame";
import Radio from "./Radio";

const CHAPTERS = [
  { id: "spark", label: "The spark", f1: "Formation lap" },
  { id: "problem", label: "The problem", f1: "On the grid" },
  { id: "how", label: "How it works", f1: "Race laps" },
  { id: "stack", label: "The stack, and why", f1: "Pit wall" },
  { id: "built", label: "What I built", f1: "In the garage" },
  { id: "hard", label: "The hard part", f1: "Safety car" },
  { id: "results", label: "Results", f1: "Classification" },
  { id: "stuck", label: "What stuck", f1: "Debrief" },
];

function ChapterHead({ n, label, accent, dark = false }: { n: number; label: string; accent: string; dark?: boolean }) {
  const f1 = CHAPTERS[n - 1]?.f1;
  return (
    <div className="ch-head mb-10 flex items-center gap-4">
      <span className="mono tnum text-[13px]" style={{ color: accent }}>{String(n).padStart(2, "0")}</span>
      <span className="ch-line h-px w-16 origin-left" style={{ background: accent }} />
      <span className="label opacity-60">{label}</span>
      {f1 && <span className={`label -skew-x-12 px-2.5 py-1 ${dark ? "bg-[var(--accent)] text-white" : "bg-[var(--ink)] text-[var(--paper)]"}`}>{f1}</span>}
    </div>
  );
}

/* "0.575 s" -> counts 0.000 → 0.575, keeps prefix and suffix */
function CountUp({ value, root }: { value: string; root: React.RefObject<HTMLDivElement> }) {
  const el = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const m = value.match(/-?\d[\d,]*\.?\d*/);
    if (!m || reduced() || !el.current) return;
    const raw = m[0], num = parseFloat(raw.replace(/,/g, "")), dec = (raw.split(".")[1] || "").length, comma = raw.includes(",");
    const pre = value.slice(0, m.index), post = value.slice((m.index ?? 0) + raw.length);
    const o = { v: 0 };
    const render = () => { if (el.current) el.current.textContent = pre + (comma ? Math.round(o.v).toLocaleString("en-US") : o.v.toFixed(dec)) + post; };
    render();
    gsap.to(o, { v: num, duration: 1.8, ease: "expo.out", onUpdate: render, onComplete: () => { if (el.current) el.current.textContent = value; },
      scrollTrigger: { trigger: el.current, scroller: root.current, start: "top 85%" } });
  }, [value]);
  return <span ref={el}>{value}</span>;
}

export default function ProjectPage({ slug, onClose, onOpen }: { slug: string; onClose: () => void; onOpen: (s: string) => void }) {
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i] as Project | undefined;
  const next = projects[(i + 1) % projects.length];
  const st = p ? stories[p.slug] : undefined;
  const scroller = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(-1);
  const [curtain, setCurtain] = useState<Project | null>(null);
  const [shared, setShared] = useState(false);
  const { scrollYProgress } = useScroll({ container: scroller });
  const bar = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); setChapter(-1); }, [slug]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);

  useGSAP(() => {
    if (!p) return;
    const sc = scroller.current!;
    const still = reduced();
    // opening title
    if (!still) gsap.from(".op-char", { yPercent: 110, duration: 1.2, stagger: 0.03, ease: "expo.out", delay: 0.35 });
    // chapter tracking
    CHAPTERS.forEach((c, k) => {
      gsap.timeline({ scrollTrigger: { trigger: `#ch-${c.id}`, scroller: sc, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && setChapter(k) } });
    });
    if (still) return;
    // chapter heads: line grows, title rises
    gsap.utils.toArray<HTMLElement>(".ch-head", sc).forEach((h) => {
      gsap.from(h.querySelector(".ch-line"), { scaleX: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: h, scroller: sc, start: "top 85%" } });
    });
    gsap.utils.toArray<HTMLElement>(".rise", sc).forEach((el) => {
      gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, scroller: sc, start: "top 88%" } });
    });
    // words light up as you read
    gsap.utils.toArray<HTMLElement>(".read", sc).forEach((el) => {
      gsap.fromTo(el.querySelectorAll(".w"), { opacity: 0.15 }, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: el, scroller: sc, start: "top 80%", end: "bottom 45%", scrub: true } });
    });
    // how-it-works: line draws, steps light up
    gsap.fromTo(".flow-line", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".flow", scroller: sc, start: "top 60%", end: "bottom 60%", scrub: true } });
    gsap.utils.toArray<HTMLElement>(".flow-step", sc).forEach((el) => {
      gsap.fromTo(el, { opacity: 0.25, x: 30 }, { opacity: 1, x: 0, ease: "power2.out", scrollTrigger: { trigger: el, scroller: sc, start: "top 75%", end: "top 50%", scrub: true } });
      gsap.fromTo(el.querySelector(".flow-dot"), { scale: 0.4, backgroundColor: "#0B0B0C" }, { scale: 1, backgroundColor: "#D9100A", scrollTrigger: { trigger: el, scroller: sc, start: "top 60%", toggleActions: "play none none reverse" }, duration: 0.4 });
    });
    // diagrams draw themselves; notes and labels light up one at a time
    gsap.utils.toArray<HTMLElement>(".stage", sc).forEach((st) => {
      const draws = st.querySelectorAll(".draw"), pops = st.querySelectorAll(".pop"), calls = st.querySelectorAll(".callout");
      gsap.set(draws, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(pops, { opacity: 0 });
      gsap.set(calls, { opacity: 0.25, x: 16 });
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: st.querySelector(".stage-fig") ?? st, scroller: sc, start: "top 80%", end: "bottom 50%", scrub: 0.6 } });
      tl.to(draws, { strokeDashoffset: 0, stagger: 0.08, duration: 1 }, 0)
        .to(pops, { opacity: 1, stagger: 0.04, duration: 0.5 }, 0.15)
        .to(calls, { opacity: 1, x: 0, stagger: 0.55, duration: 0.5 }, 0.2);
    });
    // generic route strip for the other projects
    gsap.utils.toArray<HTMLElement>(".fd", sc).forEach((fd) => {
      const nodes = fd.querySelectorAll(".fd-node"), links = fd.querySelectorAll(".fd-link");
      gsap.set(links, { scaleX: 0, scaleY: 0 });
      gsap.set(nodes, { opacity: 0.35 });
      const horizontal = matchMedia("(min-width: 768px)").matches;
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: fd, scroller: sc, start: "top 78%", end: "bottom 55%", scrub: 0.6 } });
      nodes.forEach((n, k) => {
        tl.to(n, { opacity: 1, duration: 0.4 }, k * 0.6);
        if (links[k]) tl.to(links[k], horizontal ? { scaleX: 1, scaleY: 1, duration: 0.5 } : { scaleX: 1, scaleY: 1, duration: 0.5 }, k * 0.6 + 0.4);
      });
    });
    // captures: wipe in, then parallax
    gsap.utils.toArray<HTMLElement>(".shot", sc).forEach((el) => {
      gsap.fromTo(el, { clipPath: "inset(14% 8% 14% 8%)", scale: 0.94 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none", scrollTrigger: { trigger: el, scroller: sc, start: "top 95%", end: "top 35%", scrub: true } });
    });
    // the page itself changes colour for the hard part, then returns
    gsap.timeline({ scrollTrigger: { trigger: "#ch-hard", scroller: sc, start: "top 70%", end: "bottom 30%", toggleActions: "play reverse play reverse" } })
      .to(sc, { backgroundColor: "#0B0B0C", duration: 0.8, ease: "power2.inOut" });
  }, { scope: scroller, dependencies: [slug], revertOnUpdate: true });

  if (!p || !st) return null;
  const accent = "#D9100A"; // one accent across the site, whatever the project
  const HARD_BG = "#0B0B0C", HARD_FG = "#F4F2EE";

  const share = () => {
    const url = `${location.origin}/work/${p.slug}/`;
    (navigator.clipboard?.writeText(url) ?? Promise.reject()).catch(() => window.prompt("Copy this link", url)).finally(() => { setShared(true); setTimeout(() => setShared(false), 2200); });
  };
  const goNext = () => {
    if (reduced()) return onOpen(next.slug);
    setCurtain(next);
    setTimeout(() => { onOpen(next.slug); setTimeout(() => setCurtain(null), 120); }, 750);
  };
  const jump = (id: string) => { const el = scroller.current?.querySelector(`#ch-${id}`) as HTMLElement | null; el && scroller.current?.scrollTo({ top: el.offsetTop - 40, behavior: "smooth" }); };
  const words = (t: string) => t.split(" ").map((w, k) => <span key={k} className="w">{w} </span>);
  const shots = st.shots;

  return (
    <motion.div
      ref={scroller}
      data-lenis-prevent
      className="fixed inset-0 z-[65] overflow-y-auto overflow-x-hidden overscroll-contain bg-bg text-fg"
      initial={{ clipPath: "circle(0% at 50% 100%)" }} animate={{ clipPath: "circle(150% at 50% 100%)" }} exit={{ clipPath: "circle(0% at 50% 100%)" }}
      transition={{ duration: 1, ease }}
      role="dialog" aria-label={`${p.title} story`}
    >
      {/* reading progress */}
      <motion.div className="fixed inset-x-0 top-0 z-[61] h-[3px] origin-left" style={{ scaleX: bar, background: accent }} />

      {/* top bar */}
      <div className="sticky top-0 z-[60] flex items-center justify-between gutter border-b-[3px] border-[var(--ink)] bg-[var(--paper)] py-3">
        <Button variant="outline" size="sm" onClick={onClose}><ArrowLeft /> All work</Button>
        <span className="label hidden text-fg/60 sm:block">{chapter >= 0 ? `${String(chapter + 1).padStart(2, "0")} · ${CHAPTERS[chapter].label}` : p.kind}</span>
        <div className="flex items-center gap-4"><button onClick={share} className="mono border-2 border-[var(--ink)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-[var(--accent)] hover:text-white" aria-label="Copy a share link with a preview card">{shared ? "Link copied ✓" : "Share ↗"}</button><span className="label tnum text-fg/50">{String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span></div>
      </div>

      {/* chapter rail */}
      <nav className="fixed left-[max(16px,2vw)] top-1/2 z-[60] hidden -translate-y-1/2 flex-col gap-3 min-[1560px]:flex" aria-label="Chapters">
        {CHAPTERS.map((c, k) => (
          <button key={c.id} onClick={() => jump(c.id)} className="group flex items-center gap-3 text-left">
            <span className="h-px transition-all duration-500" style={{ width: k === chapter ? 36 : 14, background: k === chapter ? accent : "rgba(11,11,12,.25)" }} />
            <span className="mono text-[11px] transition-colors" style={{ color: k === chapter ? "var(--ink)" : "rgba(20,22,25,.35)" }}>{c.label}</span>
          </button>
        ))}
      </nav>

      <div key={slug}>
        {/* opening */}
        <header className="relative overflow-hidden pb-16"><div className="chequer-strip h-4" aria-hidden /><div className="gutter pt-10 md:pt-14">
          <span aria-hidden="true" className="disp pointer-events-none absolute -top-4 right-[-1vw] select-none text-[clamp(160px,27vw,400px)] leading-[0.8] text-transparent opacity-[0.11] [-webkit-text-stroke:3px_var(--ink)]">{String(i + 1).padStart(2, "0")}</span>
          <div className="relative mx-auto max-w-[1200px]">
            <div className="label mb-5" style={{ color: accent }}>Round {String(projects.findIndex((x) => x.slug === p.slug) + 1).padStart(2, "0")} · Season 2025–2026</div>
            <div className="flex flex-wrap items-center gap-2">
              {p.award && <Badge variant="award">{p.award} · {p.context}</Badge>}
              <Badge variant="outline">{p.kind}</Badge>
            </div>
            <h2 className="disp mt-6 text-[clamp(40px,7.4vw,118px)] leading-[0.92]">
              <span className="inline-block overflow-hidden pb-[0.06em]">{[...p.title].map((ch, k) => <span key={k} className="op-char inline-block whitespace-pre">{ch}</span>)}</span>
            </h2>
            <p className="rise mt-8 max-w-[34ch] text-[clamp(22px,2.4vw,34px)] leading-[1.2] text-fg/85">{st.tagline}</p>
            <dl className="rise mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t-[3px] border-[var(--ink)] pt-8 md:grid-cols-4">
              {[["Role", p.role], ["Context", p.context], ["Year", p.year]].map(([k, v]) => (
                <div key={k} className="min-w-0"><dt className="label mb-2 text-fg/40">{k}</dt><dd className="text-[15px] leading-snug text-fg/85">{v}</dd></div>
              ))}
              <div className="col-span-2 min-w-0 md:col-span-1"><dt className="label mb-2 text-fg/40">Stack</dt>
                <dd className="flex flex-wrap gap-1.5">{p.stack.slice(0, 8).map((s) => <Badge key={s} variant="muted" className="normal-case tracking-normal">{s}</Badge>)}</dd></div>
            </dl>
          </div></div>
        </header>
        <div className="gutter">
          <motion.div initial={{ opacity: 0, y: 80, rotateX: 18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 1.2, delay: 0.5, ease }} className="mx-auto max-w-[1300px] [perspective:1400px]">
            <Frame p={p} shot={shots.find((s) => !s.video) ?? shots[0]} live className={shots[0]?.illus === "poster" ? "mx-auto max-w-[860px]" : ""} />
          </motion.div>
        </div>

        <article className="mx-auto max-w-[1200px] gutter">
          {/* the short version */}
          {briefs[p.slug] && (
            <section aria-label="The short version" className="pt-24 md:pt-32">
              <div className="mb-6 flex items-center gap-3"><span className="label -skew-x-12 bg-[var(--accent)] px-3 py-1 text-[var(--accent-ink)]">Pit board</span><span className="label opacity-60">The short version, no jargon</span></div>
              <div className="grid border-[3px] border-[var(--ink)] md:grid-cols-3" style={{ boxShadow: `8px 8px 0 ${accent}` }}>
                {([["The problem", briefs[p.slug].problem], ["What I built", briefs[p.slug].built], ["The result", briefs[p.slug].result]] as const).map(([h, t], k) => (
                  <div key={h} className="rise border-[var(--ink)] p-6 md:p-8 [&:not(:first-child)]:border-t-[3px] md:[&:not(:first-child)]:border-l-[3px] md:[&:not(:first-child)]:border-t-0">
                    <div className="mono mb-3 text-[12px]" style={{ color: "var(--accent)" }}>{String(k + 1).padStart(2, "0")} · {h}</div>
                    <p className="text-[17px] leading-relaxed">{t}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
          {briefs[p.slug] && <Radio slug={p.slug} text={briefs[p.slug].result} />}
          {/* 01 spark */}
          <section id="ch-spark" className="pt-32 md:pt-44">
            <ChapterHead n={1} label="The spark" accent={accent} />
            <p className="read max-w-[30ch] text-[clamp(28px,3.4vw,52px)] leading-[1.12] tracking-[-0.02em]">{words(st.spark)}</p>
            <div className="rise mt-14 flex max-w-[720px] gap-4 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-6 md:p-8" style={{ boxShadow: `8px 8px 0 ${accent}` }}>
              <Lightbulb className="mt-1 h-5 w-5 shrink-0" style={{ color: accent }} />
              <div><div className="label mb-2 text-fg/50">In plain words</div><p className="text-[18px] leading-relaxed text-fg/85">{st.analogy}</p></div>
            </div>
          </section>

          {/* 02 problem */}
          <section id="ch-problem" className="pt-32 md:pt-44">
            <ChapterHead n={2} label="The problem" accent={accent} />
            <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
              <p className="read text-[clamp(24px,2.6vw,38px)] leading-[1.25] tracking-[-0.01em]">{words(p.problem)}</p>
              <p className="rise self-end border-l-2 pl-6 text-[17px] leading-relaxed text-fg/65" style={{ borderColor: accent }}>{p.lead}</p>
            </div>
          </section>

          {/* 03 how it works */}
          <section id="ch-how" className="pt-32 md:pt-44">
            <ChapterHead n={3} label="How it works" accent={accent} />
            {p.slug === "smart-capex" ? (
              <>
                <h3 className="rise disp mb-16 max-w-[20ch] text-[clamp(28px,3.4vw,52px)] leading-[0.98]">Five laps, <span style={{ color: accent }}>from raw counters to a decision.</span></h3>
                <CapexStory accent={accent} />
              </>
            ) : (<>
            <FlowDiagram steps={st.flow} accent={accent} />
            {FIGS[p.slug] && (
              <>
                <h3 className="rise disp mb-16 mt-4 max-w-[22ch] text-[clamp(28px,3.4vw,52px)] leading-[0.98]">{FIGS[p.slug].heading[0]} <span style={{ color: accent }}>{FIGS[p.slug].heading[1]}</span></h3>
                <LapList laps={FIGS[p.slug].laps} accent={accent} />
              </>
            )}
            {!FIGS[p.slug] && (
            <div className="grid gap-12 md:grid-cols-[0.8fr_1.4fr]">
              <div className="md:sticky md:top-32 md:self-start">
                <h3 className="rise disp text-[clamp(28px,3.4vw,52px)] leading-[0.98]">{st.flow.length} steps, <span style={{ color: accent }}>start to finish.</span></h3>
                <p className="rise mt-5 max-w-[34ch] text-[16px] leading-relaxed text-fg/60">Follow the line. Each step hands its output to the next one.</p>
              </div>
              <ol className="flow relative">
                <span className="absolute bottom-6 left-[14px] top-6 w-[3px] bg-[var(--ink)]/15" />
                <span className="flow-line absolute bottom-6 left-[14px] top-6 w-[3px] origin-top" style={{ background: `linear-gradient(${accent}, ${accent}55)` }} />
                {st.flow.map((s, k) => (
                  <li key={s.title} className="flow-step relative grid grid-cols-[32px_1fr] gap-6 pb-12 last:pb-0">
                    <span className="flow-dot relative z-10 mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]">
                      <span className="mono text-[12px] font-bold text-white">{k + 1}</span>
                    </span>
                    <div className="border-[3px] border-[var(--ink)] bg-[var(--paper)] p-6 transition-[box-shadow,transform] duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--accent)]">
                      <div className="disp text-[clamp(20px,1.8vw,26px)] leading-[1.05]">{s.title}</div>
                      <p className="mt-2 text-[16px] leading-relaxed text-fg/70">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            )}
            </>)}
          </section>

          {/* 04 stack, and why */}
          <section id="ch-stack" className="pt-32 md:pt-44">
            <ChapterHead n={4} label="The stack, and why" accent={accent} />
            <h3 className="rise disp max-w-[22ch] text-[clamp(28px,3.4vw,52px)] leading-[0.98]">
              {p.stack.length} tools, <span style={{ color: accent }}>each with a reason to be there.</span>
            </h3>
            <div className="mt-14 grid gap-12">
              {ROLE_ORDER.map((role) => {
                const items = (stackWhy[p.slug] ?? []).filter((x) => x.role === role);
                if (!items.length) return null;
                return (
                  <div key={role} className="grid gap-5 border-t-[3px] border-[var(--ink)] pt-6 md:grid-cols-[200px_1fr] md:gap-10">
                    <div className="label pt-1 text-fg/50">{role}</div>
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {items.map((x) => (
                        <li key={x.tool} className="rise group border-[3px] border-[var(--ink)] bg-[var(--paper)] p-5 transition-[box-shadow,transform] duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--acc)]" style={{ ["--acc" as string]: accent } as React.CSSProperties}>
                          <div className="flex items-center gap-2.5">
                            <span className="h-2.5 w-2.5 transition-transform duration-300 group-hover:rotate-45" style={{ background: accent }} />
                            <span className="text-[19px] font-semibold tracking-[-0.01em]">{x.tool}</span>
                          </div>
                          <p className="mt-2 text-[15px] leading-relaxed text-fg/65">{x.why}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 05 built + captures */}
          <section id="ch-built" className="pt-32 md:pt-44">
            <ChapterHead n={5} label="What I built" accent={accent} />
            <ul className="grid gap-3 md:grid-cols-2">
              {p.built.map((b, k) => (
                <li key={k} className="rise flex gap-4 border-[3px] border-[var(--ink)] p-6 text-[16px] leading-relaxed text-fg/85" style={{ boxShadow: "5px 5px 0 var(--ink)" }}>
                  <span className="mono tnum text-[12px]" style={{ color: accent }}>{String(k + 1).padStart(2, "0")}</span><span>{b}</span>
                </li>
              ))}
            </ul>
            {shots.length > 0 && (
              <div className="mt-24 grid gap-20">
                <div className="label text-fg/50">{shots.length === 1 && shots[0].illus === "poster" ? "The real dashboards hold private data, so the numbers are drawn instead" : "Real captures from the running project, then the numbers as an illustration"}</div>
                {shots.map((s, k) => (
                  <figure key={s.src ?? s.illus} className={k % 2 ? "md:pl-[8%]" : "md:pr-[8%]"}>
                    <div className="shot"><Frame p={p} shot={s} live /></div>
                    <figcaption className="mt-4 flex gap-3 text-[15px] leading-relaxed text-fg/65">
                      <span className="mono tnum text-[12px]" style={{ color: accent }}>{String(k + 1).padStart(2, "0")}</span>{s.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        </article>

        {/* 06 hard part, the page turns to the project colour here */}
        <section id="ch-hard" className="mt-32 pb-32 md:mt-44 md:pb-44" style={{ color: HARD_FG }}>
          <div className="chequer-strip mb-20 h-4 md:mb-28" aria-hidden />
          <div className="mx-auto max-w-[1200px] gutter">
            <ChapterHead n={6} label="The hard part" accent={accent} dark />
            <h3 className="rise disp max-w-[18ch] text-[clamp(32px,4.6vw,74px)] leading-[0.96]">{p.hard.title}</h3>
            <p className="read mt-10 max-w-[46ch] text-[clamp(20px,1.9vw,27px)] leading-[1.4] opacity-90">{words(p.hard.body)}</p>
          </div>
        </section>

        <article className="mx-auto max-w-[1200px] gutter">
          {/* 07 results */}
          <section id="ch-results" className="pt-32 md:pt-44">
            <div className="chequer mb-10 h-5" aria-hidden />
            <ChapterHead n={7} label="Results" accent={accent} />
            <div className={`grid gap-3 sm:grid-cols-2 ${p.results.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {p.results.map((r) => (
                <div key={r.label} className="rise min-w-0 border-[3px] border-[var(--ink)] p-7" style={{ boxShadow: "6px 6px 0 var(--ink)" }}>
                  <div className="disp tnum text-[clamp(30px,3.2vw,50px)] leading-none" style={{ color: accent }}><CountUp value={r.value} root={scroller} /></div>
                  <div className="mt-4 text-[15px] text-fg/85">{r.label}</div>
                  {r.note && <div className="mono mt-1 text-[12px] text-fg/45">{r.note}</div>}
                </div>
              ))}
            </div>
          </section>

          {/* 08 limits + learned */}
          <section id="ch-stuck" className="pb-32 pt-32 md:pb-44 md:pt-44">
            <ChapterHead n={8} label="What stuck" accent={accent} />
            <p className="read max-w-[32ch] text-[clamp(26px,3vw,46px)] leading-[1.15] tracking-[-0.02em]">{words(st.learned)}</p>
            {p.limits && (
              <div className="rise mt-14 max-w-[720px] border-[3px] border-[var(--ink)] p-6 md:p-8" style={{ boxShadow: "6px 6px 0 var(--ink)" }}>
                <div className="label mb-3 inline-block -skew-x-12 bg-[var(--ink)] px-2.5 py-1 text-[var(--paper)]">Limits, stated plainly</div>
                <p className="text-[16px] leading-relaxed text-fg/70">{p.limits}</p>
              </div>
            )}
            {p.links.length > 0 && (
              <div className="rise mt-10 flex flex-wrap gap-3">
                {p.links.map((l) => <Button key={l.href} asChild variant="outline" size="lg"><a href={l.href} target="_blank" rel="noreferrer">{l.label} <ArrowUpRight /></a></Button>)}
              </div>
            )}
          </section>
        </article>

        {/* next story */}
        <button onClick={goNext} className="group relative block w-full overflow-hidden bg-[var(--ink)] text-left text-[var(--paper)]">
          <div className="chequer-strip h-4" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 top-4 translate-y-full bg-[var(--accent)] transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0" />
          <div className="relative mx-auto flex max-w-[1200px] flex-col gap-6 gutter py-20 md:flex-row md:items-end md:justify-between md:py-28">
            <div>
              <div className="label mb-5 inline-block -skew-x-12 bg-[var(--accent)] px-3 py-1 text-white transition-colors duration-500 group-hover:bg-[var(--ink)]">Next round · {String(projects.findIndex((x) => x.slug === next.slug) + 1).padStart(2, "0")}</div>
              <div className="disp text-[clamp(44px,8.4vw,132px)] leading-[0.9]">{next.title}</div>
              <div className="mt-5 max-w-[48ch] text-white/70 transition-colors duration-500 group-hover:text-white">{stories[next.slug]?.tagline}</div>
            </div>
            <span className="flex h-20 w-20 shrink-0 items-center justify-center border-[3px] border-white bg-[var(--accent)] text-white transition-all duration-500 group-hover:bg-[var(--ink)] group-hover:[transform:translate(-4px,-4px)] group-hover:shadow-[6px_6px_0_#fff]"><ArrowRight className="h-8 w-8" /></span>
          </div>
        </button>
      </div>

      {/* curtain between stories */}
      <AnimatePresence>
        {curtain && (
          <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-[var(--accent)]"
            initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.7, ease }}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.5 }} className="px-6 text-center">
              <div className="label mb-5 inline-block -skew-x-12 bg-[var(--ink)] px-3 py-1 text-white">Next round</div>
              <div className="disp text-[clamp(44px,9vw,130px)] leading-[0.92] text-white">{curtain.title}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
