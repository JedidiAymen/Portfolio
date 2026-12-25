import type { ReactNode } from "react";

/* Smart CapEx, told as five laps. Each diagram redraws itself as you scroll, and the notes beside it
   light up one at a time. Every number and name comes from the project data; the shapes are schematic. */

export const RED = "var(--accent)";
export const INK = "currentColor";
export const line = { fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const D = (p: React.SVGProps<SVGPathElement>) => <path pathLength={1} className="draw" {...line} {...p} />;
export const T = ({ x, y, children, size = 13, weight = 500, fill = INK, anchor = "start" }: { x: number; y: number; children: ReactNode; size?: number; weight?: number; fill?: string; anchor?: "start" | "middle" | "end" }) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} className="mono pop">{children}</text>
);
export const Mark = ({ n, x, y }: { n: number; x: number; y: number }) => (
  <g className="pop">
    <circle cx={x} cy={y} r={13} fill={RED} />
    <text x={x} y={y + 5} fontSize={14} fontWeight={800} fill="#fff" textAnchor="middle" className="mono">{n}</text>
  </g>
);

export function Fig({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 760 440" role="img" aria-label={label} className="block h-auto w-full" style={{ color: "var(--ink)" }}>
      {children}
    </svg>
  );
}

/* 1 · Collect */
function Collect() {
  const lanes = [{ y: 90, step: 11 }, { y: 170, step: 28 }, { y: 250, step: 56 }];
  return (
    <Fig label="Three sources with different time steps flow into Parquet files and are queried with DuckDB">
      {lanes.map((l, k) => {
        let ticks = "";
        for (let x = 30; x <= 290; x += l.step) ticks += `M${x} ${l.y - 12}v24`;
        return (
          <g key={k}>
            <D d={`M30 ${l.y}H300`} />
            <D d={ticks} strokeWidth={2} opacity={0.55} />
            <T x={30} y={l.y - 22} size={14}>source {k + 1}</T>
          </g>
        );
      })}
      <D d="M300 90C340 90 340 170 380 170M300 170H380M300 250C340 250 340 170 380 170" />
      <D d="M380 170H405" />
      {/* parquet */}
      <path d="M410 128v84c0 14 38 22 52 22s52-8 52-22v-84" className="draw" pathLength={1} {...line} />
      <ellipse cx={462} cy={128} rx={52} ry={16} className="draw" pathLength={1} {...line} fill="var(--paper)" />
      <path d="M410 168c0 14 38 22 52 22s52-8 52-22M410 148c0 14 38 22 52 22s52-8 52-22" className="draw" pathLength={1} {...line} strokeWidth={2} opacity={0.5} />
      <T x={462} y={262} anchor="middle">Parquet</T>
      <D d="M520 170H575" />
      <path d="M566 160l12 10-12 10" className="draw" pathLength={1} {...line} />
      {/* duckdb */}
      <rect x={585} y={122} width={140} height={96} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <T x={655} y={165} anchor="middle" size={16} weight={800}>DuckDB</T>
      <T x={655} y={187} anchor="middle" size={14}>SQL on the files</T>
      {/* number */}
      <rect x={30} y={296} width={330} height={96} fill={RED} className="pop" />
      <text x={46} y={350} fontSize={46} fontWeight={900} fill="#fff" className="disp pop">380.4M</text>
      <T x={46} y={378} size={15} fill="#fff">raw rows in</T>
      <T x={30} y={420} size={14}>shapes are schematic · counts are real</T>
      <Mark n={1} x={300} y={46} />
      <Mark n={2} x={462} y={86} />
      <Mark n={3} x={655} y={96} />
    </Fig>
  );
}

/* 2 · Reconcile */
function Reconcile() {
  const cell = 34, cols = 7, rows = 5;
  const bad = new Set([2, 5, 9, 13, 16, 20, 24, 27, 31]);
  const grid = (ox: number, oy: number, clean: boolean) =>
    Array.from({ length: cols * rows }, (_, k) => {
      const cx = ox + (k % cols) * cell, cy = oy + Math.floor(k / cols) * cell, isBad = bad.has(k);
      return (
        <g key={k} className="pop">
          <rect x={cx} y={cy} width={cell - 4} height={cell - 4} fill={clean ? "var(--accent-soft, #fff)" : "var(--paper)"} stroke={INK} strokeWidth={2} />
          {!clean && isBad && <path d={`M${cx + 7} ${cy + 7}l${cell - 18} ${cell - 18}M${cx + cell - 11} ${cy + 7}l${-(cell - 18)} ${cell - 18}`} stroke={RED} strokeWidth={3.5} strokeLinecap="round" />}
          {clean && <path d={`M${cx + 8} ${cy + 15}l6 6 11-12`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.7} />}
        </g>
      );
    });
  return (
    <Fig label="Cells where two sources disagree pass through explicit rules and come out with zero conflicts">
      {grid(30, 70, false)}
      <T x={30} y={52} size={14}>two sources, same cell + hour</T>
      {/* gate */}
      <D d="M300 150H358" />
      <rect x={364} y={70} width={44} height={170} fill={INK} className="pop" />
      <T x={386} y={60} anchor="middle" size={14}>rules</T>
      <path d="M376 105h20M376 135h20M376 165h20M376 195h20" stroke="var(--paper)" strokeWidth={3} className="pop" />
      <D d="M414 150H462" />
      <path d="M452 140l12 10-12 10" className="draw" pathLength={1} {...line} />
      {grid(470, 70, true)}
      <T x={470} y={52} size={14}>one value per cell-hour</T>
      {/* counters */}
      <T x={30} y={290} size={44} weight={900} fill={RED}>9.1M</T>
      <T x={30} y={312} size={15}>conflicts found</T>
      <T x={500} y={290} size={44} weight={900}>0</T>
      <T x={500} y={312} size={15}>left in the output</T>
      <D d="M240 276H460" strokeDasharray="2 10" />
      {/* stop banner */}
      <rect x={30} y={344} width={700} height={56} fill="none" stroke={INK} strokeWidth={3} className="pop" />
      <path d="M44 344h40l-14 56H30z" fill={RED} className="pop" />
      <T x={100} y={378} size={14} weight={700}>the build stops if a single conflict survives</T>
      <T x={720} y={378} size={15} anchor="end">99.18M cell-hours</T>
      <Mark n={1} x={350} y={44} />
      <Mark n={2} x={386} y={30} />
      <Mark n={3} x={720} y={44} />
    </Fig>
  );
}

/* 3 · Trace */
function Trace() {
  return (
    <Fig label="A number on screen is followed back through its SHA-256 fingerprint to the exact Parquet file">
      <rect x={30} y={60} width={200} height={120} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <T x={130} y={122} anchor="middle" size={42} weight={900}>11.6%</T>
      <T x={130} y={150} anchor="middle" size={14}>number on screen</T>
      <D d="M236 120H300" />
      <path d="M290 110l12 10-12 10" className="draw" pathLength={1} {...line} />
      <g className="pop">
        <rect x={308} y={92} width={136} height={56} rx={28} fill={INK} />
        <text x={376} y={127} fontSize={16} fontWeight={800} fill="var(--paper)" textAnchor="middle" className="mono">SHA-256</text>
      </g>
      <D d="M450 120H512" />
      <path d="M502 110l12 10-12 10" className="draw" pathLength={1} {...line} />
      {[0, 1, 2].map((k) => (
        <g key={k} className="pop">
          <rect x={524 + k * 14} y={72 + k * 12} width={150} height={96} fill="var(--paper)" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <T x={612} y={132} anchor="middle" size={14} weight={800}>.parquet</T>
      <D d="M612 196V250Q612 292 570 292H172Q130 292 130 250V196" />
      <path d="M116 212l14-16 14 16" className="draw" pathLength={1} {...line} />
      <T x={370} y={322} anchor="middle" size={15}>follow it back to the exact file</T>
      <rect x={30} y={352} width={380} height={64} fill={RED} className="pop" />
      <text x={46} y={398} fontSize={40} fontWeight={900} fill="#fff" className="disp pop">599</text>
      <T x={150} y={392} size={15} fill="#fff">Parquet files · 12.4 GB</T>
      <T x={440} y={392} size={15}>each one tracked by its hash</T>
      <Mark n={1} x={130} y={36} />
      <Mark n={2} x={376} y={68} />
      <Mark n={3} x={612} y={48} />
    </Fig>
  );
}

/* 4 · Forecast */
function Forecast() {
  let ticks = "";
  for (let k = 0; k < 43; k++) ticks += `M${60 + k * 9.6} 292v10`;
  const base = "M60 190L88 150L124 206L160 140L200 188L236 128L276 176L312 118L352 168L392 138L440 160";
  const model = "M60 232L88 214L124 240L160 208L200 228L236 200L276 222L312 196L352 218L392 204L440 212";
  const hBase = 25.4 * 7, hModel = 11.6 * 7;
  return (
    <Fig label="Over 43 rolling windows the model's error is 11.6 percent while the baseline's is 25.4 percent">
      <D d="M60 70V292H452" />
      <D d={ticks} strokeWidth={2} opacity={0.5} />
      <D d={base} stroke="#8d9097" strokeWidth={3} strokeDasharray="1 0" />
      <D d={model} stroke={RED} strokeWidth={4} />
      <T x={60} y={58} size={14}>demand error per window</T>
      <T x={256} y={324} anchor="middle" size={14}>43 rolling windows, each tested on the future</T>
      <T x={448} y={150} size={14} fill="#6b6e75">baseline</T>
      <T x={448} y={216} size={14} fill={RED} weight={700}>model</T>
      <T x={60} y={348} size={13} fill="#6b6e75">curve shapes are illustrative · scores on the right are real</T>
      {/* bars */}
      <path d="M560 292H730" {...line} className="draw" pathLength={1} />
      <rect x={570} y={292 - hBase} width={64} height={hBase} fill="#8d9097" className="pop" />
      <rect x={662} y={292 - hModel} width={64} height={hModel} fill={RED} className="pop" />
      <T x={602} y={292 - hBase - 10} anchor="middle" size={20} weight={800}>25.4%</T>
      <T x={694} y={292 - hModel - 10} anchor="middle" size={20} weight={800} fill={RED}>11.6%</T>
      <T x={602} y={314} anchor="middle" size={14}>baseline</T>
      <T x={694} y={314} anchor="middle" size={14}>model</T>
      <T x={560} y={58} size={14}>WAPE · lower is better</T>
      <Mark n={1} x={60} y={30} />
      <Mark n={2} x={236} y={104} />
      <Mark n={3} x={694} y={30} />
    </Fig>
  );
}

/* 5 · Decide */
function Decide() {
  const cand = [62, 40, 74, 46, 52, 38];
  const pick = [0, 3, 5];
  const xs: number[] = []; let x = 40; cand.forEach((w) => { xs.push(x); x += w + 10; });
  let bx = 52;
  return (
    <Fig label="An optimizer fits upgrades into a budget and a 19-tool agent answers planners' questions">
      <T x={40} y={52} size={14}>candidate upgrades</T>
      {cand.map((w, k) => (
        <rect key={k} x={xs[k]} y={66} width={w} height={56} className="pop" fill={pick.includes(k) ? RED : "var(--paper)"} stroke={INK} strokeWidth={3} strokeDasharray={pick.includes(k) ? undefined : "6 5"} />
      ))}
      {pick.map((k) => <D key={k} d={`M${xs[k] + cand[k] / 2} 126V158`} strokeWidth={2.5} />)}
      <rect x={40} y={160} width={330} height={78} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <T x={52} y={182} size={13}>budget</T>
      {pick.map((k) => { const rx = bx; bx += cand[k] + 10; return <rect key={k} x={rx} y={192} width={cand[k]} height={34} fill={RED} className="pop" stroke={INK} strokeWidth={2} />; })}
      <T x={360} y={182} size={13} anchor="end">what fits</T>
      <rect x={40} y={262} width={330} height={52} fill={INK} className="pop" />
      <T x={205} y={294} anchor="middle" size={17} weight={800} fill="var(--paper)">Pyomo + HiGHS</T>
      <T x={40} y={340} size={14}>a mixed-integer optimizer picks what fits</T>
      <D d="M370 288H410V200H440" />
      <path d="M430 190l12 10-12 10" className="draw" pathLength={1} {...line} />
      {/* agent */}
      <rect x={440} y={52} width={290} height={52} rx={26} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <T x={585} y={84} anchor="middle" size={14}>planner asks in plain words</T>
      <D d="M585 110V150" />
      <path d="M575 140l10 12 10-12" className="draw" pathLength={1} {...line} />
      <rect x={440} y={160} width={290} height={92} fill={RED} className="pop" />
      <text x={458} y={226} fontSize={56} fontWeight={900} fill="#fff" className="disp pop">19</text>
      <T x={546} y={206} size={15} fill="#fff" weight={700}>tools in the agent</T>
      <T x={546} y={230} size={13} fill="#fff">plan in, answer out</T>
      <rect x={440} y={282} width={290} height={46} fill="none" stroke={INK} strokeWidth={3} className="pop" />
      <T x={585} y={311} anchor="middle" size={14}>checked on 52 evaluation cases</T>
      <Mark n={1} x={400} y={44} />
      <Mark n={2} x={385} y={262} />
      <Mark n={3} x={730} y={44} />
    </Fig>
  );
}

export type Lap = { tag: string; title: string; plain: string; body: string; notes: string[]; fig: ReactNode };

const LAPS: Lap[] = [
  {
    tag: "Collect", title: "One place for every counter",
    plain: "Network equipment keeps counters of how busy it is, and each source reports them in its own format and time step. The first job is getting it all into one place.",
    body: "Raw counters arrive from several sources at different granularities. They land in Parquet and are queried with DuckDB.",
    notes: ["Three sources, three different time steps.", "Everything is written to Parquet files.", "DuckDB queries those files directly."],
    fig: <Collect />,
  },
  {
    tag: "Reconcile", title: "Settle every disagreement",
    plain: "When two sources disagree about the same cell and hour, we do not pick one by luck. A rule decides, and the whole build stops if any disagreement is left.",
    body: "380.4M rows fold into 99.18M cell-hours. 9.1M conflicts are resolved by explicit rules, and the pipeline fails if one survives.",
    notes: ["Conflicts show up where two sources overlap.", "One written rule per type of conflict.", "The output holds one value per cell-hour, 99.18M of them."],
    fig: <Reconcile />,
  },
  {
    tag: "Trace", title: "Every number has a file behind it",
    plain: "Each file carries a fingerprint, so a figure on screen can be followed back to the exact file it came from. Nobody has to take it on trust.",
    body: "Every artifact carries a SHA-256, so a number on screen can be traced to the exact file behind it. 599 Parquet files, 12.4 GB.",
    notes: ["Start from any number you see.", "Its SHA-256 identifies the data it used.", "That leads to one specific Parquet file."],
    fig: <Trace />,
  },
  {
    tag: "Forecast", title: "Predict demand, then grade it",
    plain: "The model predicts how demand will move. To grade it, we replay history 43 times as if the future were unknown, and compare it with a simple baseline.",
    body: "A demand model is checked over 43 rolling windows: 11.6% WAPE against 25.4% for the baseline.",
    notes: ["Error is measured on each window.", "The model stays below the baseline.", "WAPE: 11.6% for the model, 25.4% for the baseline."],
    fig: <Forecast />,
  },
  {
    tag: "Decide", title: "Fit the upgrades to the budget",
    plain: "An optimizer chooses which upgrades to fund so they fit the budget. Planners can ask questions in plain words, and the agent answers using the forecast and the plan.",
    body: "A mixed-integer optimizer picks upgrades under a budget, and a 19-tool agent lets planners question the result.",
    notes: ["Many candidate upgrades, one budget.", "Pyomo with the HiGHS solver picks what fits.", "A 19-tool agent, checked on 52 evaluation cases."],
    fig: <Decide />,
  },
];

export function LapList({ laps, accent }: { laps: Lap[]; accent: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-28 md:gap-40">
      {laps.map((l, k) => (
        <div key={l.tag} className="stage min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="label inline-block -skew-x-12 bg-[var(--accent)] px-3 py-1 text-[var(--accent-ink)]">Lap {k + 1} / {laps.length}</span>
            <span className="label opacity-60">{l.tag}</span>
          </div>
          <h4 className="disp mt-5 max-w-[22ch] text-[clamp(32px,4.2vw,64px)] leading-[0.96]">{l.title}</h4>
          <div className="stage-fig mx-auto mt-8 max-w-[1040px] overflow-x-auto border-[3px] border-[var(--ink)] bg-[var(--paper)] p-3 md:p-6" style={{ boxShadow: `10px 10px 0 ${accent}` }}>
            <div className="min-w-[640px]">{l.fig}</div>
          </div>
          <div className="mono mt-3 text-[11px] opacity-50 md:hidden">swipe the drawing sideways</div>
          <div className="mt-10 grid gap-8 md:grid-cols-[1.2fr_1fr] md:gap-16">
            <div>
              <p className="text-[clamp(18px,1.6vw,22px)] leading-relaxed">{l.plain}</p>
              <p className="mt-4 text-[15px] leading-relaxed opacity-60">{l.body}</p>
            </div>
            <ol className="grid content-start gap-4">
              {l.notes.map((n, j) => (
                <li key={j} className="callout flex items-start gap-3 text-[16px] leading-snug">
                  <span className="mono mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[13px] font-bold text-[var(--accent-ink)]">{j + 1}</span>
                  <span>{n}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CapexStory({ accent }: { accent: string }) {
  return <LapList laps={LAPS} accent={accent} />;
}
