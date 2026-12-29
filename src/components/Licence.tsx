import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { awards, profile, projects } from "../data";
import { ease, reduced } from "../lib";

const TEAM = ["ENSI", "Orange Digital Center", "LARODEC"];
const isPodium = (p: string) => /^(1st|2nd|3rd)$/.test(p);

function pad(s: string, n = 78) { return (s + "<".repeat(n)).slice(0, n); }

export default function Licence() {
  const wins = awards.filter((a) => isPodium(a.place));
  const surname = profile.name.split(" ").slice(-1)[0];
  const code = surname.slice(0, 3).toUpperCase();
  const rx = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const sx = useMotionValue(50);
  const sheen = useMotionTemplate`radial-gradient(520px circle at ${sx}% 30%, rgba(255,255,255,.55), transparent 60%)`;

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced() || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 5); rx.set((0.5 - py) * 4); sx.set(px * 100);
  };
  const leave = () => { rx.set(0); ry.set(0); sx.set(50); };

  return (
    <div style={{ perspective: 1400 }} className="mt-14 md:mt-20">
      <motion.div
        initial={{ y: 48, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-8%" }} transition={{ duration: 0.9, ease }}
        onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", background: "var(--paper)" }}
        className="relative text-[var(--ink)] [clip-path:polygon(0_0,100%_0,100%_calc(100%-34px),calc(100%-34px)_100%,0_100%)]">
        {/* header */}
        <div className="flex items-center justify-between bg-[var(--ink)] px-5 py-3 text-white md:px-7">
          <span className="mono flex items-center gap-3 text-[12px] font-bold tracking-[0.2em]"><i className="block h-3 w-3 bg-[var(--accent)]" />SUPER LICENCE</span>
          <span className="mono hidden text-[12px] font-bold tracking-[0.2em] sm:block">AI &amp; SOFTWARE ENGINEERING</span>
          <span aria-hidden="true" className="h-3.5 w-20" style={{ background: "conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0) 0 0 / 14px 14px" }} />
        </div>
        <div aria-hidden="true" className="h-[6px] bg-[var(--accent)]" />

        <div className="grid gap-8 p-5 md:grid-cols-[260px_1fr] md:gap-10 md:p-8 lg:grid-cols-[260px_1fr_320px]">
          {/* photo slot */}
          <div className="max-w-[240px] md:max-w-none">
            <div className="relative aspect-[3/4] overflow-hidden border-[3px] border-[var(--ink)]">
              {profile.photo ? <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover grayscale contrast-110" /> : (
                <>
                  <motion.div aria-hidden="true" className="absolute -inset-[40%]" style={{ background: "repeating-linear-gradient(115deg, var(--accent) 0 26px, #b90d08 26px 52px)" }}
                    animate={reduced() ? undefined : { x: [0, 52 / Math.sin(1.0)] }} transition={{ duration: 9, ease: "linear", repeat: Infinity }} />
                  <span aria-hidden="true" className="disp absolute inset-0 flex items-center justify-center text-[clamp(84px,9vw,120px)] text-transparent" style={{ WebkitTextStroke: "3px #fff" }}>AJ</span>
                </>
              )}
              <span aria-hidden="true" className="chequer absolute right-0 top-0 h-10 w-10 border-0" />
              <span aria-hidden="true" className="mono absolute left-2 top-2 bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.18em] text-white">DRIVER</span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-[var(--ink)] px-3 py-2 text-white">
                <span className="disp text-[34px] leading-none">{code}</span>
                <span className="mono text-[10px] tracking-[0.16em] opacity-70">2026</span>
              </div>
            </div>
            <div aria-hidden="true" className="mt-3 flex h-9 items-stretch gap-[2px]">
              {Array.from({ length: 46 }).map((_, i) => <i key={i} className="block bg-[var(--ink)]" style={{ width: [1, 3, 2, 1, 4, 2, 1, 3][i % 8] }} />)}
            </div>
          </div>

          {/* identity */}
          <div className="flex min-w-0 flex-col">
            <div className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Surname</div>
            <div className="disp text-[clamp(52px,7vw,104px)] leading-[0.9]">{surname}</div>
            <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <div><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Given name</dt><dd className="text-[20px] font-bold">{profile.first}</dd></div>
              <div><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Nationality</dt><dd className="text-[20px] font-bold">{profile.location}</dd></div>
              <div className="sm:col-span-2"><dt className="mono mb-2 text-[11px] uppercase tracking-[0.14em] opacity-50">Team</dt>
                <dd className="flex flex-wrap gap-2">{TEAM.map((t) => <span key={t} className="border-2 border-[var(--ink)] px-3 py-1 text-[15px] font-bold">{t}</span>)}</dd></div>
              <div className="sm:col-span-2"><dt className="mono text-[11px] uppercase tracking-[0.14em] opacity-50">Role</dt><dd className="text-[20px] font-bold">{profile.role}</dd></div>
            </dl>
            <div className="mt-8 grid grid-cols-3 border-y-[3px] border-[var(--ink)] md:mt-auto">
              {[[String(wins.length), "Podiums"], [String(projects.length), "Projects"], ["2027", "Next stint"]].map(([n, l], i) => (
                <div key={l} className={`py-3 ${i ? "border-l-2 border-[var(--ink)]/25 pl-4" : ""}`}>
                  <div className="disp text-[clamp(24px,3.4vw,44px)] leading-none" style={{ color: i === 0 ? "var(--accent)" : "var(--ink)" }}>{n}</div>
                  <div className="mono mt-1 text-[10px] uppercase tracking-[0.16em] opacity-55">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* podiums */}
          <div className="md:col-span-2 lg:col-span-1">
            <div className="mono mb-3 text-[11px] uppercase tracking-[0.14em] opacity-50">{wins.length} podiums</div>
            <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {wins.map((a, i) => (
                <motion.li key={a.what} initial={{ x: 30, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease, delay: 0.3 + i * 0.12 }}
                  className="relative grid grid-cols-[72px_1fr] items-center gap-3 overflow-hidden border-t-[3px] border-[var(--ink)] bg-[var(--ink)]/[0.04] py-3 pl-1 pr-2">
                  <span className="disp text-[44px] leading-none" style={{ color: a.place === "1st" ? "var(--accent)" : "var(--ink)" }}>P{a.place[0]}</span>
                  <span><b className="block text-[15px] leading-tight">{a.what}</b><span className="mono text-[11px] tracking-wide opacity-60">{a.detail.split(",")[0]}</span></span>
                </motion.li>
              ))}
            </ul>
            <div aria-hidden="true" className="mt-6 hidden items-end gap-2 lg:flex">
              {[["P2", 56, false], ["P1", 84, true], ["P1", 84, true]].map(([l, h, red], i) => (
                <motion.div key={i} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, ease, delay: 0.6 + i * 0.1 }}
                  style={{ height: h as number, transformOrigin: "bottom", background: red ? "var(--accent)" : "var(--ink)" }} className="flex flex-1 items-start justify-center pt-1.5">
                  <span className="disp text-[18px] leading-none text-white">{l}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* machine readable zone */}
        <div aria-hidden="true" className="mono mx-5 overflow-hidden whitespace-nowrap border-t-2 border-dashed border-[var(--ink)]/30 pt-3 text-[clamp(10px,1.5vw,16px)] leading-[1.5] tracking-[0.12em] opacity-60 md:mx-8">
          <div>{pad(`P<TUN<${surname.toUpperCase()}<<${profile.first.toUpperCase()}`)}</div>
          <div>{pad("AISWENG<2026<<PFE<2027<<ENSI<<LARODEC")}</div>
        </div>

        <a href={`mailto:${profile.email}`} className="group mx-5 mb-8 mt-5 grid items-center gap-4 bg-[var(--accent)] px-5 py-5 text-white sm:grid-cols-[auto_1fr_auto] md:mx-8 md:gap-6 md:px-7">
          <span aria-hidden="true" className="relative hidden h-3 w-3 sm:flex"><span className="absolute inset-0 animate-ping rounded-full bg-white/60" /><span className="relative h-3 w-3 rounded-full bg-white" /></span>
          <span><span className="mono block text-[11px] uppercase tracking-[0.16em] opacity-90">Next stint · open to work</span>
            <span className="disp mt-1 block text-[clamp(22px,2.6vw,34px)] leading-[1.02]">6-month PFE, starting 2027</span>
            <span className="mt-1 block text-[15px] opacity-95">End-of-studies internship in AI or software engineering.</span></span>
          <span className="mono inline-flex w-fit bg-white px-4 py-3 text-[12px] font-bold tracking-[0.12em] text-[var(--ink)] transition-transform group-hover:translate-x-1">GET IN TOUCH →</span>
        </a>

        {/* holographic sheen follows the cursor */}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: sheen }} />
      </motion.div>
    </div>
  );
}
