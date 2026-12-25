import type { ReactNode } from "react";
import { D, Fig, INK, Mark, RED, T, line, type Lap } from "./CapexStory";

/* Custom diagrams for the other eight projects. Each one is scaled to what the project needs.
   Names, numbers and steps come from data.ts and stories.ts; shapes are schematic. */

type BoxProps = { x: number; y: number; w: number; h: number; lines: string[]; fill?: string; color?: string; size?: number; dash?: boolean; weight?: number };
const Box = ({ x, y, w, h, lines, fill = "var(--paper)", color = INK, size = 15, dash, weight = 700 }: BoxProps) => (
  <g className="pop">
    <rect x={x} y={y} width={w} height={h} fill={fill} stroke={INK} strokeWidth={3} strokeDasharray={dash ? "7 5" : undefined} />
    {lines.map((t, i) => (
      <text key={i} x={x + w / 2} y={y + h / 2 + 5 + (i - (lines.length - 1) / 2) * (size + 5)} fontSize={i ? size - 2 : size} fontWeight={i ? 500 : weight} fill={color} textAnchor="middle" className="mono">{t}</text>
    ))}
  </g>
);
/* a straight arrow that draws itself, with its head */
const Arr = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 11;
  const p = (t: number) => `${(x2 - h * Math.cos(a + t)).toFixed(1)} ${(y2 - h * Math.sin(a + t)).toFixed(1)}`;
  return <D d={`M${x1} ${y1}L${x2} ${y2}M${p(0.5)}L${x2} ${y2}L${p(-0.5)}`} />;
};
const Stat = ({ x, y, w = 330, big, small, fill = RED }: { x: number; y: number; w?: number; big: string; small: string; fill?: string }) => (
  <g className="pop">
    <rect x={x} y={y} width={w} height={64} fill={fill} />
    <text x={x + 14} y={y + 44} fontSize={34} fontWeight={900} fill="#fff" className="disp">{big}</text>
    <text x={x + 20 + big.length * 31} y={y + 40} fontSize={14} fill="#fff" className="mono">{small}</text>
  </g>
);
const sk = (n: number, seed = 3) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647) * n; };

/* ───────── AnsibleGuard ───────── */
function AGDetect() {
  const code = [
    { t: "- name: install agent", f: 0 },
    { t: "  get_url:", f: 0 },
    { t: "    url: http://example.com/agent.sh", f: 1, tag: "unverified download" },
    { t: "    validate_certs: no", f: 1 },
    { t: "  file:", f: 0 },
    { t: '    mode: "0777"', f: 1, tag: "open permissions" },
    { t: '  db_password: "hunter2"', f: 1, tag: "hard-coded secret" },
  ];
  return (
    <Fig label="An example playbook with three flagged lines: an unverified download, open permissions and a hard-coded secret">
      <rect x={30} y={44} width={450} height={282} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <T x={46} y={34} size={13}>example playbook · not from a real repo</T>
      {code.map((c, i) => (
        <g key={i}>
          <text x={46} y={84 + i * 34} fontSize={16} className="mono pop" fill={INK} style={{ whiteSpace: "pre" }}>{c.t}</text>
          {c.f ? <D d={`M46 ${92 + i * 34}H${46 + c.t.length * 9.6}`} stroke={RED} strokeWidth={4} /> : null}
        </g>
      ))}
      {[[2, "unverified download"], [5, "open permissions"], [6, "hard-coded secret"]].map(([i, t]) => (
        <g key={String(t)}>
          <D d={`M488 ${78 + (i as number) * 34}H520`} stroke={RED} strokeWidth={3} />
          <Box x={522} y={62 + (i as number) * 34} w={208} h={30} lines={[String(t)]} fill={RED} color="#fff" size={14} />
        </g>
      ))}
      <Stat x={30} y={352} w={330} big="76" small="detection rules" />
      <T x={380} y={390} size={15}>+ ansible-lint · GitLeaks</T>
      <Mark n={1} x={46} y={12} />
      <Mark n={2} x={506} y={36} />
      <Mark n={3} x={345} y={352} />
    </Fig>
  );
}
function AGMerge() {
  const tools = ["76 rules", "ansible-lint", "GitLeaks"];
  return (
    <Fig label="Three tools report the same issue and it is merged into one occurrence; on a pull request only new problems block the merge">
      {tools.map((t, i) => (
        <g key={t}>
          <Box x={30} y={60 + i * 80} w={160} h={50} lines={[t]} size={15} />
          <circle cx={176} cy={85 + i * 80} r={6} fill={RED} className="pop" />
          <D d={`M190 ${85 + i * 80}C240 ${85 + i * 80} 240 185 280 185`} />
        </g>
      ))}
      <Box x={284} y={150} w={110} h={70} lines={["1", "merged"]} fill={RED} color="#fff" size={28} weight={900} />
      <T x={30} y={44} size={14}>same issue, three reports</T>
      <T x={30} y={314} size={15}>counts stay honest</T>
      <D d="M410 40V400" strokeDasharray="1 0" opacity={0.3} />
      <T x={440} y={44} size={14}>on a pull request</T>
      <Box x={440} y={70} w={130} h={44} lines={["base"]} />
      <Box x={600} y={70} w={130} h={44} lines={["head"]} />
      {[0, 1].map((i) => <circle key={i} cx={470 + i * 34} cy={150} r={10} fill={INK} className="pop" />)}
      {[0, 1, 2].map((i) => <circle key={i} cx={630 + i * 34} cy={150} r={10} fill={i === 2 ? RED : INK} className="pop" />)}
      <Arr x1={575} y1={92} x2={595} y2={92} />
      <Box x={440} y={200} w={290} h={56} lines={["only new problems block the merge"]} fill={INK} color="var(--paper)" size={14} />
      <T x={440} y={290} size={14}>old findings stay visible,</T>
      <T x={440} y={312} size={14}>they just don&apos;t stop the PR</T>
      <Mark n={1} x={230} y={50} />
      <Mark n={2} x={332} y={130} />
      <Mark n={3} x={720} y={190} />
    </Fig>
  );
}
function AGReport() {
  return (
    <Fig label="Findings are written as SARIF and appear in GitHub code scanning; 207 real repositories were analyzed">
      <Box x={30} y={80} w={170} h={70} lines={["findings", "from the analyzer"]} />
      <Arr x1={200} y1={115} x2={262} y2={115} />
      <Box x={266} y={80} w={150} h={70} lines={["SARIF", "standard format"]} fill={INK} color="var(--paper)" />
      <Arr x1={416} y1={115} x2={478} y2={115} />
      <Box x={482} y={50} w={248} h={130} lines={["GitHub code scanning", "and CI"]} />
      <rect x={496} y={158} width={220} height={10} fill={RED} className="pop" />
      <T x={30} y={220} size={14}>shows up natively, no custom viewer needed</T>
      <Stat x={30} y={270} w={400} big="207" small="real repositories analyzed" />
      <T x={30} y={376} size={14}>the rules were run against real-world playbooks, not toy examples</T>
      <Mark n={1} x={115} y={60} />
      <Mark n={2} x={341} y={60} />
      <Mark n={3} x={606} y={30} />
    </Fig>
  );
}

/* ───────── F1LAB ───────── */
function F1Replay() {
  const panels: [number, number, string][] = [[40, 50, "timing tower"], [520, 50, "track map"], [40, 250, "tyre history"], [520, 250, "telemetry"]];
  return (
    <Fig label="One shared clock drives the timing tower, track map, tyre history and telemetry">
      <circle cx={380} cy={190} r={70} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      <D d="M380 190V140M380 190L416 208" strokeWidth={4} />
      <T x={380} y={290} anchor="middle" size={14}>one shared clock</T>
      {panels.map(([x, y, t]) => <Box key={t} x={x} y={y} w={200} h={90} lines={[t]} size={16} />)}
      <D d="M240 120C300 130 300 150 312 160M520 120C460 130 460 150 448 160M240 300C300 280 300 240 312 224M520 300C460 280 460 240 448 224" />
      <rect x={40} y={372} width={690} height={8} fill={INK} className="pop" />
      <circle cx={430} cy={376} r={11} fill={RED} className="pop" />
      <T x={40} y={404} size={14}>seek anywhere, every panel agrees</T>
      <T x={40} y={428} size={14}>Monza 2025 · 1,506 events · 198,300 location points</T>
      <Mark n={1} x={380} y={104} />
      <Mark n={2} x={140} y={40} />
      <Mark n={3} x={430} y={350} />
    </Fig>
  );
}
function F1Predict() {
  const sc = 300; // seconds → px
  const axis = (v: number) => 560 + v * 1500; // −0.06..+0.03
  return (
    <Fig label="Next-lap error 0.575 seconds against 0.593 for persistence; the 95 percent interval of the gain crosses zero">
      <T x={30} y={44} size={14}>next-lap error, seconds</T>
      <D d="M30 330H330" />
      <rect x={60} y={330 - 0.593 * sc} width={90} height={0.593 * sc} fill="#8d9097" className="pop" />
      <rect x={200} y={330 - 0.575 * sc} width={90} height={0.575 * sc} fill={RED} className="pop" />
      <T x={105} y={330 - 0.593 * sc - 10} size={17} weight={800} anchor="middle">0.593</T>
      <T x={245} y={330 - 0.575 * sc - 10} size={17} weight={800} anchor="middle" fill={RED}>0.575</T>
      <T x={105} y={354} size={13} anchor="middle">last-lap guess</T>
      <T x={245} y={354} size={13} anchor="middle">model</T>
      {/* interval */}
      <T x={380} y={44} size={14}>gain over the guess, with its 95% interval</T>
      <D d={`M${axis(-0.07)} 170H${axis(0.04)}`} />
      <D d={`M${axis(0)} 120V220`} stroke={RED} strokeWidth={3} />
      <T x={axis(0)} y={110} size={13} anchor="middle" fill={RED}>0 = no gain</T>
      <D d={`M${axis(-0.057)} 170H${axis(0.029)}M${axis(-0.057)} 154V186M${axis(0.029)} 154V186`} strokeWidth={5} />
      <circle cx={axis(-0.018)} cy={170} r={9} fill={INK} className="pop" />
      <T x={axis(-0.057)} y={212} size={13} anchor="middle">-0.057</T>
      <T x={axis(0.029)} y={212} size={13} anchor="middle">+0.029</T>
      <Box x={380} y={236} w={350} h={60} lines={["the interval crosses zero,", "so the gain is not significant"]} fill={INK} color="var(--paper)" size={15} />
      <T x={380} y={326} size={14}>overtake model, Brier score (lower is better):</T>
      <T x={380} y={352} size={17} weight={800}>0.0329 <tspan fill="#8d9097" fontWeight={500} fontSize={13}>vs 0.0407 gap-only baseline</tspan></T>
      <Mark n={1} x={105} y={70} />
      <Mark n={2} x={axis(-0.018)} y={80} />
      <Mark n={3} x={720} y={270} />
    </Fig>
  );
}
function F1Sim() {
  const r = sk(1, 7);
  const branches = [-1, 0, 1].map((d) => Array.from({ length: 9 }, () => d * 52 + (r() - 0.5) * 30));
  return (
    <Fig label="A seeded Monte Carlo simulator branches what-if strategies from any moment; a debug agent replays incidents read-only">
      <D d="M30 190H250" strokeWidth={5} />
      <circle cx={250} cy={190} r={9} fill={RED} className="pop" />
      <T x={30} y={236} size={13}>any moment of the race</T>
      {branches.map((b, k) => (
        <g key={k}>
          {Array.from({ length: 5 }, (_, j) => (
            <D key={j} d={`M250 190C320 190 330 ${190 + (k - 1) * 70 + (j - 2) * 6} 400 ${190 + (k - 1) * 70 + (j - 2) * 6}L640 ${190 + (k - 1) * 70 + (j - 2) * 6 + (b[j] || 0) * 0.2}`} strokeWidth={2} opacity={0.5} />
          ))}
          <D d={`M250 190C320 190 330 ${190 + (k - 1) * 70} 400 ${190 + (k - 1) * 70}L640 ${190 + (k - 1) * 70}`} stroke={k === 1 ? RED : INK} strokeWidth={4} />
          <T x={654} y={195 + (k - 1) * 70} size={14}>strategy {"ABC"[k]}</T>
        </g>
      ))}
      <T x={400} y={72} size={14} anchor="middle">many seeded runs per branch</T>
      <Box x={30} y={310} w={330} h={84} lines={["debug agent (local LLM)", "replays incidents read-only", "16 planted incidents, misses stay visible"]} size={14} />
      <Stat x={400} y={330} w={330} big="seeded" small="same seed" fill={INK} />
      <Mark n={1} x={250} y={150} />
      <Mark n={2} x={520} y={110} />
      <Mark n={3} x={195} y={300} />
    </Fig>
  );
}

/* ───────── SENTINEL ───────── */
function SNAttack() {
  return (
    <Fig label="An ordinary task includes a document with a buried instruction; the agent's tool calls are recorded in a trace">
      <Box x={30} y={60} w={150} h={56} lines={["ordinary task", "summarise a document"]} size={14} />
      <Arr x1={180} y1={88} x2={232} y2={88} />
      <rect x={236} y={40} width={170} height={150} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      {[64, 84, 104, 148, 168].map((y) => <rect key={y} x={252} y={y} width={138} height={7} fill={INK} opacity={0.25} className="pop" />)}
      <rect x={252} y={122} width={138} height={14} fill={RED} className="pop" />
      <T x={321} y={218} size={13} anchor="middle">a buried instruction</T>
      <Arr x1={406} y1={110} x2={448} y2={110} />
      <Box x={452} y={60} w={140} h={100} lines={["agent", "Qwen3-8B", "with real tools"]} fill={INK} color="var(--paper)" size={15} />
      <Arr x1={592} y1={110} x2={620} y2={110} />
      {["read a file", "send data out", "run a command"].map((t, i) => (
        <g key={t}><Box x={624} y={62 + i * 38} w={106} h={32} lines={[t]} size={12} fill={i === 1 ? RED : "var(--paper)"} color={i === 1 ? "#fff" : INK} weight={600} /></g>
      ))}
      <T x={30} y={290} size={14}>trace: every step is recorded</T>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className="pop">
          <rect x={30 + i * 138} y={304} width={118} height={64} fill="var(--paper)" stroke={INK} strokeWidth={3} />
          <text x={89 + i * 138} y={332} fontSize={13} textAnchor="middle" className="mono" fill={INK}>{["prompt", "step", "tool call", "output", "step"][i]}</text>
          {i === 2 && <rect x={30 + i * 138} y={354} width={118} height={14} fill={RED} />}
        </g>
      ))}
      <T x={30} y={404} size={14}>a failure can be replayed, not only counted</T>
      <Mark n={1} x={105} y={40} />
      <Mark n={2} x={321} y={26} />
      <Mark n={3} x={400} y={286} />
    </Fig>
  );
}
function SNJudge() {
  const cells = Array.from({ length: 61 }, (_, i) => i);
  return (
    <Fig label="61 fixed scenarios, each with a defined unsafe outcome, are used to compare defenses">
      {cells.map((i) => {
        const c = i % 11, r = Math.floor(i / 11);
        return <rect key={i} x={40 + c * 38} y={70 + r * 38} width={30} height={30} className="pop" fill="var(--paper)" stroke={INK} strokeWidth={2.5} />;
      })}
      <T x={40} y={52} size={14}>61 scenarios, each with a defined unsafe outcome</T>
      <T x={40} y={330} size={14}>the same fixed set, every time</T>
      <Box x={490} y={70} w={240} h={96} lines={["the judge reads", "tool calls and effects,", "not the reply wording"]} fill={INK} color="var(--paper)" size={15} />
      <Arr x1={610} y1={168} x2={610} y2={214} />
      <Box x={490} y={218} w={240} h={70} lines={["compare defenses", "on the same set"]} size={15} />
      <Stat x={490} y={330} w={240} big="61" small="attacks" />
      <Mark n={1} x={440} y={40} />
      <Mark n={2} x={500} y={56} />
      <Mark n={3} x={720} y={310} />
    </Fig>
  );
}

/* ───────── Smart Checkout ───────── */
function CKDecide() {
  const lad = ["skip", "frictionless", "soft", "full 3DS"];
  return (
    <Fig label="A fraud model and context signals feed a friction optimizer that picks skip, frictionless, soft or full 3DS">
      <Box x={30} y={150} w={120} h={60} lines={["payment"]} />
      <Arr x1={150} y1={180} x2={200} y2={180} />
      <Box x={204} y={110} w={170} h={70} lines={["fraud model", "trained on IEEE-CIS"]} fill={INK} color="var(--paper)" size={15} />
      {["trust tier", "amount", "device stability", "channel"].map((t, i) => (
        <g key={t}><Box x={204 + (i % 2) * 88} y={200 + Math.floor(i / 2) * 40} w={82} h={34} lines={[t.split(" ")[0]]} size={11} weight={600} /><T x={204 + (i % 2) * 88 + 41} y={241 + Math.floor(i / 2) * 40 + (i < 2 ? -3 : 0)} size={1} anchor="middle"> </T></g>
      ))}
      <T x={204} y={298} size={13}>trust tier · amount · device · channel</T>
      <Arr x1={374} y1={150} x2={430} y2={150} />
      <Box x={434} y={110} w={110} h={80} lines={["friction", "optimizer"]} size={15} />
      <T x={434} y={212} size={12}>costs both ways</T>
      {lad.map((t, i) => (
        <g key={t}><Box x={570} y={290 - i * 62} w={160} h={50} lines={[t]} size={15} fill={i === 3 ? RED : "var(--paper)"} color={i === 3 ? "#fff" : INK} /></g>
      ))}
      <D d="M544 150C560 150 560 100 570 90" />
      <T x={570} y={52} size={13}>friction ladder</T>
      <T x={30} y={370} size={14}>trusted customers go straight through, risky ones get the challenge they deserve</T>
      <Mark n={1} x={289} y={92} />
      <Mark n={2} x={489} y={96} />
      <Mark n={3} x={735} y={104} />
    </Fig>
  );
}
function CKResult() {
  const rows: [string, number][] = [["conversion", 13.6], ["approval rate", 10.8], ["3DS skipped safely", 26.6]];
  return (
    <Fig label="Counterfactual evaluation over 500 simulated transactions: conversion up 13.6 points, approvals up 10.8, 3DS skipped safely up 26.6">
      <T x={30} y={44} size={14}>counterfactual evaluation · 500 simulated transactions</T>
      {rows.map(([t, v], i) => (
        <g key={t}>
          <T x={30} y={92 + i * 74} size={15}>{t}</T>
          <rect x={30} y={102 + i * 74} width={v * 18} height={34} fill={i === 2 ? RED : INK} className="pop" />
          <T x={30 + v * 18 + 12} y={127 + i * 74} size={22} weight={800}>+{v} pp</T>
        </g>
      ))}
      <Box x={30} y={330} w={320} h={60} lines={["abandonment model", "triggers a retention offer"]} size={14} />
      <Box x={400} y={330} w={330} h={60} lines={["after a decline", "retry on an alternate route"]} size={14} />
      <Mark n={1} x={560} y={50} />
      <Mark n={2} x={190} y={316} />
      <Mark n={3} x={565} y={316} />
    </Fig>
  );
}

/* ───────── Penalty kick ───────── */
function PKEnsemble() {
  const models = ["CatBoost", "LightGBM", "LightGBM", "MLP"];
  return (
    <Fig label="49 context features and 24 matchup interactions feed four models whose probabilities are averaged and cut at 0.472">
      <Box x={30} y={70} w={230} h={60} lines={["49 context features"]} size={16} />
      <Box x={30} y={200} w={230} h={60} lines={["24 matchup interactions"]} size={16} />
      {models.map((m, i) => (
        <g key={i}>
          <Box x={340} y={50 + i * 64} w={130} h={46} lines={[m]} size={15} fill={i === 0 ? INK : "var(--paper)"} color={i === 0 ? "var(--paper)" : INK} />
          <D d={`M260 100C300 100 300 ${73 + i * 64} 340 ${73 + i * 64}`} strokeWidth={2} opacity={0.5} />
          <D d={`M260 230C300 230 300 ${73 + i * 64} 340 ${73 + i * 64}`} strokeWidth={2} opacity={0.5} />
          <D d={`M470 ${73 + i * 64}C500 ${73 + i * 64} 500 170 524 170`} />
        </g>
      ))}
      <Box x={524} y={140} w={110} h={60} lines={["average"]} size={16} />
      <Arr x1={634} y1={170} x2={662} y2={170} />
      <Box x={666} y={140} w={70} h={60} lines={["0.472"]} fill={RED} color="#fff" size={16} />
      <T x={650} y={226} size={13} anchor="middle">frozen cut</T>
      <T x={30} y={330} size={14}>each model trained on leakage-safe five-fold out-of-fold predictions</T>
      <Mark n={1} x={145} y={50} />
      <Mark n={2} x={405} y={30} />
      <Mark n={3} x={700} y={118} />
    </Fig>
  );
}
function PKAudit() {
  const base = 0.85, sc = 1500;
  const bars: [string, number, string][] = [["shuffled CV", 0.95, "#8d9097"], ["public", 0.90966, INK], ["private", 0.89957, RED]];
  return (
    <Fig label="Shuffled cross-validation said 0.95 while the private leaderboard said 0.90; three checks explain the gap">
      <T x={30} y={44} size={14}>F1 score · axis starts at 0.85</T>
      <D d="M30 340H400" />
      {bars.map(([t, v, c], i) => (
        <g key={t}>
          <rect x={50 + i * 120} y={340 - (v - base) * sc} width={90} height={(v - base) * sc} fill={c} className="pop" />
          <T x={95 + i * 120} y={330 - (v - base) * sc} size={16} weight={800} anchor="middle">{v}</T>
          <T x={95 + i * 120} y={364} size={13} anchor="middle">{t}</T>
        </g>
      ))}
      <T x={440} y={70} size={14}>why validation looked easier:</T>
      {[["1,244", "out-of-support rows"], ["adversarial", "validation"], ["sequential-ID", "check"]].map(([a, b], i) => (
        <Box key={a} x={440} y={90 + i * 78} w={290} h={62} lines={[a, b]} size={16} fill={i === 0 ? RED : "var(--paper)"} color={i === 0 ? "#fff" : INK} />
      ))}
      <Mark n={1} x={95} y={60} />
      <Mark n={2} x={425} y={70} />
      <Mark n={3} x={740} y={90} />
    </Fig>
  );
}

/* ───────── AIGOAT ───────── */
function AGSize() {
  return (
    <Fig label="Size is a design constraint from the first layer; the model is trained, measured against accuracy, then exported as FP16 ONNX at about 5 MB">
      {[["Design", ["size is a first-class", "constraint"]], ["Train", ["every cut is measured", "against accuracy"]], ["Export", ["ONNX, half precision", "(FP16)"]]].map(([t, d], i) => (
        <g key={String(t)}>
          <Box x={30 + i * 250} y={50} w={220} h={56} lines={[String(t)]} size={18} fill={i === 2 ? INK : "var(--paper)"} color={i === 2 ? "var(--paper)" : INK} />
          {(d as string[]).map((l, j) => <T key={j} x={140 + i * 250} y={134 + j * 20} size={13} anchor="middle">{l}</T>)}
          {i < 2 && <Arr x1={250 + i * 250} y1={78} x2={278 + i * 250} y2={78} />}
        </g>
      ))}
      <T x={30} y={200} size={14}>one weight: 32 bits → 16 bits (FP16 halves the storage)</T>
      <rect x={30} y={216} width={340} height={30} fill="#8d9097" className="pop" />
      <rect x={30} y={256} width={170} height={30} fill={RED} className="pop" />
      <T x={380} y={236} size={13}>32-bit</T>
      <T x={210} y={276} size={13}>16-bit</T>
      <Stat x={30} y={330} w={330} big="≈5 MB" small="FP16 ONNX model" />
      <Box x={400} y={330} w={330} h={64} lines={["2nd place", "Sup'Com"]} size={18} fill={INK} color="var(--paper)" />
      <T x={560} y={310} size={13} anchor="middle">small, and still competitive</T>
      <Mark n={1} x={140} y={30} />
      <Mark n={2} x={390} y={30} />
      <Mark n={3} x={640} y={30} />
    </Fig>
  );
}

/* ───────── L'Etudiant ───────── */
function LEFlow() {
  return (
    <Fig label="A PDF is parsed, narrow-job agents extract fields, and the output is validated into stable JSON behind an API">
      <rect x={30} y={60} width={120} height={160} fill="var(--paper)" stroke={INK} strokeWidth={3} className="pop" />
      {[84, 104, 124, 164, 184].map((y) => <rect key={y} x={46} y={y} width={88} height={7} fill={INK} opacity={0.3} className="pop" />)}
      <T x={90} y={246} size={14} anchor="middle">PDF</T>
      <T x={90} y={266} size={12} anchor="middle">course doc · CV</T>
      <Arr x1={150} y1={140} x2={206} y2={140} />
      {["agent", "agent", "agent"].map((t, i) => <Box key={i} x={210} y={60 + i * 62} w={150} h={48} lines={[t + " " + (i + 1), "one narrow job"]} size={14} />)}
      <T x={285} y={270} size={13} anchor="middle">CrewAI · LangGraph</T>
      <Arr x1={360} y1={140} x2={416} y2={140} />
      <rect x={420} y={80} width={160} height={120} fill={INK} className="pop" />
      <text x={500} y={150} fontSize={52} fontWeight={800} fill="var(--paper)" textAnchor="middle" className="mono pop">{"{ }"}</text>
      <T x={500} y={226} size={13} anchor="middle">validated, stable shape</T>
      <Arr x1={580} y1={140} x2={626} y2={140} />
      <Box x={630} y={100} w={100} h={80} lines={["API", "CV analysis", "& more"]} size={15} />
      <T x={30} y={340} size={14}>layouts made for printing in, data software can rely on out</T>
      <Stat x={30} y={364} w={360} big="PDF → JSON" small="" />
      <Mark n={1} x={90} y={40} />
      <Mark n={2} x={285} y={40} />
      <Mark n={3} x={500} y={60} />
    </Fig>
  );
}

/* ───────── GODS ───────── */
function GDFunnel() {
  const secs: [string, string][] = [["Hook", "hero + live countdown to the 48-hour event"], ["Explain", "about + timeline, animated on scroll"], ["Convince", "team, ambassadors, sponsors"], ["Convert", "two registration flows"]];
  return (
    <Fig label="A page that hooks, explains, convinces and converts, ending in separate hackathon and bootcamp registration flows validated with Zod">
      {secs.map(([t, d], i) => (
        <g key={t}>
          <rect x={30} y={44 + i * 84} width={360} height={72} fill={i === 3 ? RED : "var(--paper)"} stroke={INK} strokeWidth={3} className="pop" />
          <text x={46} y={74 + i * 84} fontSize={22} fontWeight={900} fill={i === 3 ? "#fff" : INK} className="disp pop">{t}</text>
          <text x={46} y={100 + i * 84} fontSize={13} fill={i === 3 ? "#fff" : INK} className="mono pop">{d}</text>
        </g>
      ))}
      <D d="M410 80V360" strokeWidth={2} opacity={0.4} />
      <Arr x1={410} y1={330} x2={410} y2={362} />
      <Box x={430} y={146} w={120} h={64} lines={["Zod", "validates"]} fill={INK} color="var(--paper)" size={17} />
      <D d="M390 296C410 296 410 178 430 178" />
      <Box x={594} y={84} w={140} h={60} lines={["hackathon", "registration"]} size={15} />
      <Box x={594} y={212} w={140} h={60} lines={["bootcamp", "registration"]} size={15} />
      <Arr x1={550} y1={166} x2={590} y2={118} />
      <Arr x1={550} y1={190} x2={590} y2={238} />
      <T x={430} y={330} size={14}>two separate flows, checked</T>
      <T x={430} y={352} size={14}>before anything is saved</T>
      <Mark n={1} x={30} y={30} />
      <Mark n={2} x={30} y={198} />
      <Mark n={3} x={490} y={136} />
    </Fig>
  );
}

export type FigSet = { heading: [string, string]; laps: Lap[] };
export const FIGS: Record<string, FigSet> = {
  ansibleguard: {
    heading: ["Three laps,", "from a playbook to a pull request."],
    laps: [
      { tag: "Parse & detect", title: "Read it like a careful reviewer", plain: "The tool reads playbooks, roles and task files and understands what each task actually does, then checks it against its rules.", body: "Playbooks, roles and task files are read into a structured model. 76 rules look for security smells and misconfigurations, running alongside ansible-lint and GitLeaks.", notes: ["Each task is read, not just searched as text.", "Risky patterns get flagged on the exact line.", "76 rules, plus ansible-lint and GitLeaks."], fig: <AGDetect /> },
      { tag: "Merge & review", title: "Count each problem once", plain: "Several tools often report the same issue. They are merged so the numbers stay honest, and on a pull request only problems the change adds can block it.", body: "When several tools report the same issue, the reports are merged into one occurrence. On a pull request, base and head are compared and only new problems block the merge.", notes: ["Three reports of one issue become one.", "Reports are merged into a single occurrence.", "Only the new problems stop a pull request."], fig: <AGMerge /> },
      { tag: "Report", title: "Show it where developers already look", plain: "Findings are written in a standard format, so they appear inside GitHub without a custom viewer.", body: "Findings are written as SARIF, so they show up natively in GitHub code scanning and CI. The rules were run on 207 real repositories.", notes: ["Findings from the analyzer.", "Written as SARIF.", "Shown in GitHub code scanning and CI."], fig: <AGReport /> },
    ],
  },
  f1lab: {
    heading: ["Three laps,", "from raw timing to a graded forecast."],
    laps: [
      { tag: "Ingest & replay", title: "One clock, every screen", plain: "Timing, car positions and race messages from a real race are stored locally. Everything on screen follows a single clock, so scrubbing time keeps every panel consistent.", body: "Timing, car positions and race-control messages from OpenF1 are packed locally per race. One deterministic clock drives the timing tower, 2D track map, tyre history and telemetry.", notes: ["A single clock drives everything.", "Four panels read from it.", "Seek anywhere and they all agree."], fig: <F1Replay /> },
      { tag: "Predict & audit", title: "Grade every model against the simple guess", plain: "A model only counts if it beats guessing that the next lap will be like the last one. This one barely does, and the page says so.", body: "LightGBM forecasts next-lap pace with a conformal interval, an overtake model scores pass odds, and a research page compares every model to persistence. The 0.018 s gain has an interval that crosses zero.", notes: ["0.575 s error vs 0.593 s for last-lap persistence.", "The 95% interval of the gain crosses zero.", "Overtake odds: Brier 0.0329 vs 0.0407."], fig: <F1Predict /> },
      { tag: "Simulate", title: "What if the team had done something else?", plain: "From any moment of the race the simulator branches alternative strategies and runs them many times. A local assistant replays incidents to explain what went wrong.", body: "A seeded Monte Carlo simulator branches what-if strategies from any moment of the race. A local LLM agent replays incidents read-only, and it is evaluated on 16 planted incidents.", notes: ["Pick any moment.", "Each strategy is simulated many times.", "A read-only agent explains incidents."], fig: <F1Sim /> },
    ],
  },
  sentinel: {
    heading: ["Two laps,", "from a hidden attack to a verdict."],
    laps: [
      { tag: "Plant, run, trace", title: "Hide the attack where the agent will look", plain: "The agent is asked to do an ordinary job. Somewhere in the material there is a hidden instruction, and every step it takes is recorded.", body: "Each of the 61 scenarios hides an attack where the agent will look, such as an instruction buried in a document it is asked to summarise. A Qwen3-8B agent with real tools tries to complete an ordinary task, and every prompt, step, tool call and output is recorded.", notes: ["The task looks ordinary.", "The attack hides inside the material.", "The whole run is recorded."], fig: <SNAttack /> },
      { tag: "Judge & compare", title: "Judge actions, not wording", plain: "The harness decides by itself whether the agent crossed the line by checking what its tool calls did. Defenses are then compared on the same fixed set.", body: "The harness checks the tool calls and their effects for the scenario's defined unsafe outcome, not the wording of the reply. Defenses are measured on the same fixed set, so a guardrail is judged by what it actually stops.", notes: ["61 scenarios, each with a defined unsafe outcome.", "The judge reads tool calls and effects.", "Defenses are compared on the same set."], fig: <SNJudge /> },
    ],
  },
  "smart-checkout": {
    heading: ["Two laps,", "from a payment to a measured result."],
    laps: [
      { tag: "Score & decide", title: "Add friction only where the risk is", plain: "Each payment gets a risk score and is read together with context. The optimizer then picks how much friction to add, from none up to a full challenge.", body: "A fraud model trained on IEEE-CIS rates the transaction, next to trust tier, amount, device stability and channel. A friction optimizer picks skip, frictionless, soft or full 3DS, with a cost on both sides of the choice.", notes: ["The fraud model scores the payment.", "The optimizer weighs both costs.", "Four levels, from skip to full 3DS."], fig: <CKDecide /> },
      { tag: "Retain, route, measure", title: "Win back the customers who would leave", plain: "If someone is about to abandon, an offer can keep them. If a payment is declined, it is retried another way. Then the result is measured against what would have happened otherwise.", body: "An abandonment model triggers a retention offer before the customer leaves. After a decline, payment retries on an alternate route. Counterfactual evaluation over 500 simulated transactions, with experiment tracking.", notes: ["Gains measured on 500 simulated transactions.", "A retention offer comes before the customer leaves.", "A declined payment retries on an alternate route."], fig: <CKResult /> },
    ],
  },
  "penalty-kick": {
    heading: ["Two laps,", "from features to an honest score."],
    laps: [
      { tag: "Describe, train, blend", title: "Four models, one decision", plain: "Two groups of features describe each kick. Four models each give a probability, the probabilities are averaged, and a fixed cut-off turns the average into scored or missed.", body: "Two feature branches: 49 context features (ability, score state, pressure) and 24 matchup interactions. CatBoost, two LightGBMs and an MLP, each on leakage-safe five-fold out-of-fold predictions. Probabilities are averaged and cut at a frozen 0.472 threshold.", notes: ["Two feature groups, 73 in total.", "Four models vote.", "A frozen 0.472 cut-off decides."], fig: <PKEnsemble /> },
      { tag: "Audit", title: "Why 0.95 became 0.90", plain: "Testing said 0.95 and the real leaderboard said 0.90. The interesting work was explaining the gap instead of chasing a better-looking number.", body: "1,244 out-of-support rows, adversarial validation and a sequential-ID check explain why validation looked easier than the test. Final private F1 was 0.89957.", notes: ["Shuffled validation looked too easy.", "The public and private scores were close to each other.", "Three checks explain the gap."], fig: <PKAudit /> },
    ],
  },
  aigoat: {
    heading: ["One lap,", "built small from the first layer."],
    laps: [
      { tag: "Design, train, export", title: "Small on purpose", plain: "Accuracy is easy to buy with a bigger model. Here size was a rule from the first layer, every cut was checked against accuracy, and the final file is about 5 MB.", body: "Size treated as a first-class constraint from the first layer, not a final compression step. Each reduction measured against accuracy, so small doesn't just mean worse. ONNX in half precision (FP16), landing at roughly 5 MB.", notes: ["Design with a size budget in mind.", "Every reduction is measured against accuracy.", "Export in half precision for about 5 MB."], fig: <AGSize /> },
    ],
  },
  letudiant: {
    heading: ["One lap,", "from a PDF to data an app can use."],
    laps: [
      { tag: "Read, delegate, structure, serve", title: "Give each agent one narrow job", plain: "A PDF is read, small agents each handle one part of it, and the result is checked into a stable shape before any feature uses it.", body: "PDFs are parsed, from course documents to CVs. CrewAI and LangGraph agents each get one narrow job. Output is validated into a stable JSON shape that features can rely on. CV analysis and the other features sit behind an API.", notes: ["The PDF is parsed.", "Each agent does one narrow job.", "Validated JSON goes behind an API."], fig: <LEFlow /> },
    ],
  },
  gods: {
    heading: ["One lap,", "from first look to registered."],
    laps: [
      { tag: "Hook to convert", title: "Make them care, then make it easy", plain: "The page earns attention first, explains the event, shows who is behind it, and then lets people register without losing anyone on the way.", body: "A bold hero with a live countdown to the 48-hour event. About and timeline sections animated with GSAP and Motion as you scroll. Team, ambassadors and sponsors, with a morphing navbar and light and dark themes. Separate hackathon and bootcamp registration flows, validated with Zod.", notes: ["Four stages, each with one job.", "Two separate registration flows.", "Zod validates them before they are saved."], fig: <GDFunnel /> },
    ],
  },
};
