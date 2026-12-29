import type { Project } from "@/data";
import { cn } from "@/lib";
import type { Shot } from "@/stories";
import Cover from "./Covers";
import { Poster } from "./Illustrations";
import { CapexCity, CapexDecide, CapexMap } from "./SmartCapexArt";

const ILLUS = { "capex-city": CapexCity, "capex-map": CapexMap, "capex-decide": CapexDecide };
export type IllusKey = keyof typeof ILLUS;

/* A pit-monitor frame around a real capture, an illustration, or the generated cover. */
export function Frame({ p, shot, className = "", live = false }: { p: Project; shot?: Shot; className?: string; live?: boolean }) {
  const poster = shot?.illus === "poster";
  const Art = shot?.illus && shot.illus !== "poster" ? ILLUS[shot.illus] : null;
  return (
    <div className={cn("overflow-hidden border-[3px] border-[var(--ink)] bg-[var(--ink)]", className)} style={{ boxShadow: "10px 10px 0 var(--accent)" }}>
      <div className="flex items-center gap-3 bg-[var(--ink)] px-3 py-2 text-white">
        <span className="label -skew-x-12 bg-[var(--accent)] px-2.5 py-0.5 text-[10px] text-white">{poster || Art ? "Illustration" : shot?.video ? "Live capture" : "Capture"}</span>
        <span className="mono truncate text-[10.5px] text-white/60">{(shot?.url ?? `${p.slug} · private`).replace(/^illustration\s*·\s*/i, "")}</span>
        <span aria-hidden="true" className="ml-auto h-3 w-16 shrink-0" style={{ background: "conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0) 0 0 / 12px 12px" }} />
      </div>
      <div className={cn("relative overflow-hidden", poster ? "aspect-[4/3]" : "aspect-[16/10]")}>
        {poster ? <Poster slug={p.slug} /> : Art ? <Art /> : shot?.video ? (
          <video src={shot.src} className="h-full w-full object-cover object-top" autoPlay={live} muted loop playsInline preload="metadata" />
        ) : shot?.src ? (
          <img src={shot.src} alt={shot.caption} loading="lazy" className="h-full w-full object-cover object-left-top" />
        ) : <Cover p={p} />}
      </div>
    </div>
  );
}
