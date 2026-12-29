import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { projects, type Project } from "../data";
import { ease } from "../lib";

/* Telemetry compare: two projects side by side, like two drivers' laps. All values come from data.ts. */
export default function Compare({ open }: { open: (slug: string) => void }) {
  const [show, setShow] = useState(false);
  const [a, setA] = useState("smart-capex"), [b, setB] = useState("sentinel");
  useEffect(() => {
    if (!show) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setShow(false);
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [show]);
  const pa = projects.find((p) => p.slug === a)!, pb = projects.find((p) => p.slug === b)!;
  const shared = pa.stack.filter((t) => pb.stack.includes(t));

  const rows: [string, (p: Project) => React.ReactNode][] = [
    ["Kind", (p) => p.kind], ["Year", (p) => p.year], ["Role", (p) => p.role], ["Context", (p) => p.context],
    ["Result", (p) => p.award ?? "—"],
    ["Key numbers", (p) => <ul className="grid gap-1.5">{p.results.slice(0, 3).map((r) => <li key={r.label}><b className="disp text-[18px] text-[var(--accent)]">{r.value}</b> <span className="text-[13px] opacity-75">{r.label}</span></li>)}</ul>],
    ["Stack", (p) => <div className="flex flex-wrap gap-1">{p.stack.slice(0, 8).map((t) => <span key={t} className={`mono border-2 px-1.5 py-0.5 text-[11px] ${shared.includes(t) ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--ink)]/60"}`}>{t}</span>)}</div>],
  ];

  const Picker = ({ value, set, other, label }: { value: string; set: (s: string) => void; other: string; label: string }) => (
    <div><div className="label mb-2 text-[var(--mist)]">{label}</div>
      <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">{projects.map((p) => (
        <button key={p.slug} disabled={p.slug === other} onClick={() => set(p.slug)} className={`mono shrink-0 border-[3px] border-[var(--ink)] px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] disabled:opacity-25 ${p.slug === value ? "bg-[var(--accent)] text-white" : "bg-[var(--paper)] hover:bg-[var(--ink)] hover:text-white"}`}>{p.title}</button>
      ))}</div></div>
  );

  return (
    <>
      <button onClick={() => setShow(true)} className="mono mb-10 inline-flex items-center gap-2 border-[3px] border-[var(--ink)] bg-[var(--paper)] px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[var(--accent)] hover:text-white hover:shadow-[6px_6px_0_var(--ink)]">
        <span aria-hidden="true">⇄</span> Compare two projects
      </button>
      <AnimatePresence>
        {show && (
          <motion.div data-lenis-prevent role="dialog" aria-label="Compare two projects" className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--paper)] text-[var(--ink)]"
            initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ clipPath: "inset(100% 0 0 0)" }} transition={{ duration: 0.7, ease }}>
            <div className="sticky top-0 z-10 flex items-center justify-between gutter border-b-[3px] border-[var(--ink)] bg-[var(--paper)] py-3">
              <span className="label -skew-x-12 bg-[var(--ink)] px-3 py-1 text-[var(--paper)]">Telemetry compare</span>
              <button onClick={() => setShow(false)} className="mono border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] shadow-[4px_4px_0_var(--ink)] hover:bg-[var(--accent)] hover:text-white">Close ✕</button>
            </div>
            <div className="mx-auto max-w-[1200px] gutter pb-20 pt-8">
              <h2 className="disp text-[clamp(32px,5vw,72px)] leading-[0.95]">Two projects,<br />one screen</h2>
              <div className="mt-8 grid gap-6 md:grid-cols-2"><Picker value={a} set={setA} other={b} label="Driver A" /><Picker value={b} set={setB} other={a} label="Driver B" /></div>
              <div className="mt-8 grid grid-cols-2 border-[3px] border-[var(--ink)]" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
                {[pa, pb].map((p, i) => (
                  <div key={p.slug} className={`p-4 md:p-6 ${i ? "border-l-[3px] border-[var(--ink)]" : ""} bg-[var(--ink)] text-white`}>
                    <div className="label text-white/60">Driver {i ? "B" : "A"}</div>
                    <div className="disp mt-1 text-[clamp(22px,3.4vw,48px)] leading-[0.95]">{p.title}</div>
                    <button onClick={() => { setShow(false); setTimeout(() => open(p.slug), 500); }} className="mono mt-3 text-[11px] uppercase tracking-[0.1em] underline underline-offset-4 hover:text-[var(--accent)]">Open page ↗</button>
                  </div>
                ))}
                {rows.map(([k, f]) => (
                  <div key={k} className="contents">
                    <div className="col-span-2 border-t-[3px] border-[var(--ink)] bg-[var(--ink)]/[0.06] px-4 py-1.5 md:px-6"><span className="label text-[var(--accent)]">{k}</span></div>
                    {[pa, pb].map((p, i) => <div key={p.slug + k} className={`min-w-0 px-4 py-3 text-[14px] leading-snug md:px-6 md:text-[15px] ${i ? "border-l-[3px] border-[var(--ink)]" : ""}`}>{f(p)}</div>)}
                  </div>
                ))}
              </div>
              <p className="mono mt-5 text-[12px] opacity-70">{shared.length ? <>Shared tools are highlighted in red: {shared.join(", ")}.</> : "These two projects share no tools."}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
