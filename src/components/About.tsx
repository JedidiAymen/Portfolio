import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { awards, capabilities, experience, profile } from "../data";
import { EGGS, useEggs } from "../eggs/EggContext";
import { StrawHat } from "../eggs/Eggs";
import { ease, reduced } from "../lib";
import { Pill, RoundButton } from "./Magnetic";

const reveal = { initial: { y: 36 }, whileInView: { y: 0 }, viewport: { once: true, margin: "-8%" }, transition: { duration: 0.8, ease } } as const;

const F1_LABEL: Record<string, string> = { "Data & ML": "Power unit", "LLM agents & security": "Aero", "Backend & product": "Chassis" };

export default function About() {
  const podiums = awards.filter((a) => /^(1st|2nd|3rd)$/.test(a.place)).length;
  const team = ["ENSI", "Orange Digital Center", "LARODEC"];
  return (
    <section id="about" className="gutter py-24 md:py-36" style={{ background: "var(--ink)", color: "var(--paper)" }}>
      <div className="mx-auto max-w-[1200px]">
        <div className="label mb-6" style={{ color: "var(--accent)" }}>About · Driver profile</div>
        <motion.h2 {...reveal} className="max-w-[18ch] text-[clamp(36px,5.4vw,80px)] font-normal leading-[1.0] tracking-[-0.035em]">
          Under every abstraction, there's a reason it works. I like finding it.
        </motion.h2>

        <motion.div {...reveal} className="mt-16 pb-8 text-[var(--ink)] [clip-path:polygon(0_0,100%_0,100%_calc(100%-34px),calc(100%-34px)_100%,0_100%)]" style={{ background: "var(--paper)" }}>
          <div className="flex items-center justify-between bg-[var(--ink)] px-5 py-3 text-white md:px-7">
            <span className="mono text-[12px] font-bold tracking-[0.2em]">SUPER LICENCE</span>
            <span className="mono hidden text-[12px] font-bold tracking-[0.2em] sm:block">AI &amp; SOFTWARE ENGINEERING</span>
            <span aria-hidden="true" className="h-3.5 w-20" style={{ background: "conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0) 0 0 / 14px 14px" }} />
          </div>
          <div className="grid gap-8 p-5 md:grid-cols-[240px_1fr_minmax(0,300px)] md:gap-10 md:p-8">
            <div className="relative aspect-[3/4] max-w-[220px] overflow-hidden border-[3px] border-[var(--ink)] md:max-w-none">
              {profile.photo ? <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover" /> : (
                <>
                  <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(115deg, var(--accent) 0 26px, #b90d08 26px 52px)" }} />
                  <span aria-hidden="true" className="disp absolute inset-0 flex items-center justify-center text-[clamp(72px,9vw,112px)] text-transparent" style={{ WebkitTextStroke: "3px #fff" }}>AJ</span>
                </>
              )}
              <span aria-hidden="true" className="chequer absolute right-0 top-0 h-10 w-10 border-0" />
            </div>
            <dl className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2"><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Surname</dt><dd className="disp text-[clamp(38px,4.6vw,58px)] leading-[0.95]">{profile.name.split(" ").slice(-1)[0]}</dd></div>
              <div><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Given name</dt><dd className="text-[19px] font-bold">{profile.first}</dd></div>
              <div><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Nationality</dt><dd className="text-[19px] font-bold">{profile.location}</dd></div>
              <div className="sm:col-span-2"><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Team</dt><dd className="text-[19px] font-bold leading-snug">{team.join(" · ")}</dd></div>
              <div className="sm:col-span-2"><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Role</dt><dd className="text-[19px] font-bold">{profile.role}</dd></div>
            </dl>
            <div className="content-start">
              <div className="mono mb-3 text-[11px] uppercase tracking-[0.14em] opacity-50">{podiums} podiums</div>
              <ul className="grid gap-3">
                {awards.filter((a) => /^(1st|2nd|3rd)$/.test(a.place)).map((a) => (
                  <li key={a.what} className="grid grid-cols-[64px_1fr] items-center gap-3 border-t-[3px] border-[var(--ink)] pt-2">
                    <span className="disp text-[34px] leading-none" style={{ color: a.place === "1st" ? "var(--accent)" : "var(--ink)" }}>P{a.place[0]}</span>
                    <span><b className="block text-[15px] leading-tight">{a.what}</b><span className="text-[13px] opacity-60">{a.detail.split(",")[0]}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <a href={`mailto:${profile.email}`} className="group mx-5 grid items-center gap-4 bg-[var(--accent)] px-5 py-5 text-white sm:grid-cols-[auto_1fr_auto] md:mx-8 md:gap-6 md:px-7">
            <span aria-hidden="true" className="relative hidden h-3 w-3 sm:flex"><span className="absolute inset-0 animate-ping rounded-full bg-white/60" /><span className="relative h-3 w-3 rounded-full bg-white" /></span>
            <span><span className="mono block text-[11px] uppercase tracking-[0.16em] opacity-90">Next stint · open to work</span>
              <span className="disp mt-1 block text-[clamp(22px,2.6vw,34px)] leading-[1.02]">6-month PFE, starting 2027</span>
              <span className="mt-1 block text-[15px] opacity-95">End-of-studies internship in AI or software engineering.</span></span>
            <span className="mono inline-flex w-fit bg-white px-4 py-3 text-[12px] font-bold tracking-[0.12em] text-[var(--ink)] transition-transform group-hover:translate-x-1">GET IN TOUCH →</span>
          </a>
        </motion.div>

        <div className="mt-16 max-w-[760px]">
          <motion.div {...reveal} className="space-y-5 text-[17px] leading-relaxed text-white/80">
            <p>
              I'm {profile.first}, a final-year computer science engineering student at ENSI in Tunisia. I build software end to end: data pipelines, ML models, LLM agents, APIs, and the interface someone ends up clicking.
            </p>
            <p>
              What I care about most is evidence. A forecast should beat a simple baseline before it ships. An agent should be attacked before it gets real tools. A validation score that looks too good probably has a leak. My projects keep their failures visible, because that's where I learn the most.
            </p>
            <p>
              Away from the keyboard I'm usually watching a race with the timing screen open, reading <em>Designing Data-Intensive Applications</em>, or waiting for the next One Piece chapter. I work on Arch Linux with Hyprland and Neovim.
            </p>
          </motion.div>
        </div>

        <div className="mt-20 grid gap-4 md:grid-cols-3">
          {capabilities.map((c, i) => (
            <motion.div key={c.title} initial={{ y: 40, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.7, ease, delay: i * 0.08 }}
              className="border border-white/25 p-7 transition-colors duration-300 hover:border-[var(--accent)]">
              <div className="label" style={{ color: "var(--accent)" }}>{F1_LABEL[c.title] ?? "Setup"}</div>
              <h3 className="mt-3 text-[24px] font-normal tracking-[-0.01em]">{c.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">{c.body}</p>
              <div className="mono mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-white/50">{c.tools.map((t) => <span key={t}>{t}</span>)}</div>
            </motion.div>
          ))}
        </div>

        <div className="mt-28 grid gap-16 md:grid-cols-2 md:gap-20">
          <div>
            <div className="label mb-6 text-white/50">Experience</div>
            <ol className="border-b border-white/15">
              {experience.map((e) => (
                <motion.li {...reveal} key={e.title} className="grid gap-2 border-t border-white/15 py-6 sm:grid-cols-[150px_1fr] sm:gap-6">
                  <span className="mono tnum pt-1 text-[12px]" style={{ color: "var(--accent)" }}>{e.when}</span>
                  <div className="min-w-0">
                    <div className="text-[19px]">{e.title} <span className="text-white/50">· {e.where}</span></div>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-white/65">{e.what}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
          <div>
            <div className="label mb-6 text-white/50">Podiums & results</div>
            <ul className="border-b border-white/15">
              {awards.map((a) => (
                <motion.li {...reveal} key={a.what} className="grid grid-cols-[110px_1fr] items-baseline gap-6 border-t border-white/15 py-6">
                  <span className="disp tnum text-[28px] leading-none" style={{ color: /^(1st|2nd|3rd)$/.test(a.place) ? "var(--accent)" : "var(--paper)" }}>{a.place}</span>
                  <div className="min-w-0"><div className="text-[17px]">{a.what}</div><div className="text-[14px] text-white/50">{a.detail}</div></div>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 text-[15px] text-white/65">Languages: Arabic (native), French (fluent), English (fluent).</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => {
      const d = new Date();
      const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" }).format(d);
      const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Africa/Tunis" }).format(d);
      setT(`${time} GMT+1${day === "Sunday" ? " · race day" : ""}`);
    };
    f(); const id = setInterval(f, 15000); return () => clearInterval(id);
  }, []);
  return <span className="tnum">{t}</span>;
}

export function Footer() {
  const { found, trigger } = useEggs();
  const [copied, setCopied] = useState(false);
  const [hint, setHint] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const curve = useTransform(scrollYProgress, [0, 1], [0, -260]);
  const btnX = useTransform(scrollYProgress, [0, 1], [80, 0]);

  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1800); };
    navigator.clipboard?.writeText(profile.email).then(done).catch(() => {
      const r = document.createRange(); const el = document.getElementById("email-text");
      if (el) { r.selectNodeContents(el); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
    });
  };

  return (
    <div ref={ref} id="contact" className="relative" style={{ overflowX: "clip" }}>
      <div aria-hidden="true" className="relative h-[clamp(36px,6vh,56px)] overflow-hidden" style={{ background: "var(--paper)" }}>
        <motion.div className="absolute -inset-x-20 inset-y-0 flex -skew-x-[24deg]" style={{ x: curve }}>
          {Array.from({ length: 40 }).map((_, i) => <i key={i} className="block h-full w-[clamp(60px,8vw,110px)] shrink-0" style={{ background: i % 2 ? "var(--accent)" : "var(--ink)" }} />)}
        </motion.div>
      </div>
      <footer className="gutter pb-[calc(28px+env(safe-area-inset-bottom,0px))] pt-24 md:pt-32" style={{ background: "var(--ink)", color: "var(--paper)" }}>
        <div className="mx-auto max-w-[1200px]">
          <div className="grid items-end gap-12 md:grid-cols-[1.2fr_1fr] md:gap-16">
            <div>
              <div className="label mb-5" style={{ color: "var(--accent)" }}>Contact · Team radio</div>
              <h2 className="disp text-[clamp(64px,11vw,168px)] leading-[0.88]">Box,<br /><span style={{ color: "var(--accent)" }}>box.</span></h2>
            </div>
            <motion.div style={{ x: btnX, borderColor: "var(--accent)" }} className="border-l-[6px] bg-[#17171a] p-6 md:p-7">
              <div className="label text-white/45">Incoming message · Let's work together</div>
              <p className="mt-3 text-[clamp(18px,1.8vw,24px)] leading-snug">{profile.status}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <RoundButton href={`mailto:${profile.email}`} size={104} bg="var(--accent)" fg="#fff" fill="var(--paper)" fillText="var(--ink)" label="Email Aymen">Get in touch</RoundButton>
                <Pill dark onClick={copy}><span id="email-text">{copied ? "Copied to clipboard" : profile.email}</span></Pill>
                <Pill dark href={profile.github}>GitHub ↗</Pill>
              </div>
              <div aria-hidden="true" className="mt-6 flex h-7 items-center gap-1">
                {[8, 16, 26, 12, 30, 18, 8, 22, 28, 14, 10, 24, 30, 16, 8, 20, 12, 26, 18, 8].map((h, i) => (
                  <motion.i key={i} className="block w-1 rounded-full" style={{ height: h, background: "var(--accent)", originY: 0.5 }}
                    animate={reduced() ? undefined : { scaleY: [1, 0.35 + ((i * 7) % 6) / 6, 1] }} transition={{ duration: 1.2 + (i % 5) * 0.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.05 }} />
                ))}
              </div>
            </motion.div>
          </div>
          {profile.photo && <img src={profile.photo} alt={profile.name} className="mt-10 h-24 w-24 rounded-full object-cover" />}

          <div className="mt-24 flex flex-wrap items-end justify-between gap-8 text-[14px]">
            <div className="flex flex-wrap gap-10">
              <div><div className="label mb-2 text-white/40">Version</div>2026 © Edition</div>
              <div><div className="label mb-2 text-white/40">Local time</div><Clock /></div>
            </div>
            <div className="relative flex items-end gap-6">
              <button onClick={() => trigger("bounty")} className="transition-transform hover:-rotate-12 hover:scale-110" aria-label="A straw hat. Click it.">
                <StrawHat size={44} />
              </button>
              <button onClick={() => setHint((h) => !h)} className="text-left" aria-expanded={hint}>
                <div className="label mb-2 text-white/40">Easter eggs</div>
                <span className="tnum">{found.length} / {EGGS.length} found</span>
              </button>
              {hint && (
                <div className="absolute bottom-full right-0 mb-4 w-[min(340px,80vw)] rounded-xl p-5 text-[13px] leading-relaxed shadow-2xl" style={{ background: "var(--graphite)" }}>
                  <div className="label mb-3 text-white/40">Hints, for racers and pirates</div>
                  <ul className="space-y-2">
                    {EGGS.map((e) => (
                      <li key={e.id} className="flex gap-3"><span style={{ color: found.includes(e.id) ? "var(--lime)" : "rgba(255,255,255,.3)" }}>{found.includes(e.id) ? "●" : "○"}</span><span className="text-white/75">{e.hint}</span></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex gap-6">
              <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-[var(--accent)]">GitHub</a>
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-[var(--accent)]">LinkedIn</a>}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
