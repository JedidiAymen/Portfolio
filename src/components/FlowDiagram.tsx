import type { Step } from "@/stories";

/* The route of the work, drawn as a pit-lane strip: boxes connected by a line that draws itself on scroll. */
export default function FlowDiagram({ steps, accent }: { steps: Step[]; accent: string }) {
  return (
    <div className="fd mb-14 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-5 md:p-7" style={{ boxShadow: `8px 8px 0 ${accent}`, color: "var(--ink)" }}>
      <div className="label mb-5 flex items-center justify-between opacity-70">
        <span>Race route · {steps.length} stops</span><span className="hidden sm:block">follow the line</span>
      </div>
      <ol className="flex flex-col items-stretch md:flex-row">
        {steps.map((s, k) => (
          <li key={s.title} className="flex flex-1 flex-col items-stretch md:flex-row md:items-center">
            <div className="fd-node flex flex-1 items-center gap-3 border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 py-3 md:flex-col md:items-start md:gap-2">
              <span className="mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[12px] font-bold text-[var(--accent-ink)]">{k + 1}</span>
              <span className="disp text-[clamp(18px,1.6vw,24px)] leading-none">{s.title}</span>
            </div>
            {k < steps.length - 1 && (
              <span className="relative block h-7 w-[3px] self-center md:h-[3px] md:w-8 md:self-auto">
                <span className="fd-link absolute inset-0 origin-top bg-[var(--ink)] md:origin-left" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
