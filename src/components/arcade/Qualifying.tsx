import { useCallback, useEffect, useRef, useState } from "react";
import { reduced, store } from "../../lib";
import { Btn, fmtLap, POLE_LAP, readBests, saveBest, type GameProps } from "./shared";

/* Qualifying lap: a small top-down car, three laps, race the ghost of your best lap.
   Everything is simulated in a fixed 120 Hz step so the ghost replays exactly. */
const W = 1000, H = 600, LAPS = 3, N = 720, HALF = 36;
const DRS: [number, number] = [320, 395], WEAR = [1, 0.94, 0.88];
const GHOST_KEY = "aj-qual-ghost", SECT_KEY = "aj-qual-sectors";

// Tunable feel
const VMAX = 300, ACC = 230, BRAKE = 460, COAST = 0.32, TURN = 2.7, SCRUB = 0.55, GRASS_DRAG = 2.6, GRASS_CAP = 95;

const CTRL: [number, number][] = [
  [170, 330], [190, 190], [330, 120], [480, 150], [610, 215], [760, 170], [880, 215], [915, 330], [830, 430], [690, 420],
  [560, 480], [420, 500], [290, 480], [200, 430],
];

type V = [number, number];
function buildTrack() {
  const dense: V[] = [];
  for (let i = 0; i < CTRL.length; i++) {
    const p0 = CTRL[(i - 1 + CTRL.length) % CTRL.length], p1 = CTRL[i], p2 = CTRL[(i + 1) % CTRL.length], p3 = CTRL[(i + 2) % CTRL.length];
    for (let k = 0; k < 60; k++) {
      const t = k / 60, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      dense.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = cum[cum.length - 1], pts: V[] = [];
  let j = 0;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * L; while (cum[j + 1] < t) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length], u = (t - cum[j]) / (cum[j + 1] - cum[j] || 1);
    pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return { pts, L };
}
const TRACK = buildTrack();

function nearest(x: number, y: number, from: number) {
  let best = from, bd = Infinity;
  for (let d = -45; d <= 45; d++) {
    const i = (from + d + N) % N, p = TRACK.pts[i], dd = (p[0] - x) ** 2 + (p[1] - y) ** 2;
    if (dd < bd) { bd = dd; best = i; }
  }
  return { idx: best, dist: Math.sqrt(bd) };
}

type GhostLap = { t: number; pts: number[] }; // flat: x, y, a, prog per sample, 20 Hz
const STEP = 1 / 120, SAMPLE = 6; // sample every 6 steps = 20 Hz

export default function Qualifying({ setStatus }: GameProps) {
  const cv = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const keys = useRef({ l: false, r: false, up: false, down: false });
  const touch = useRef(false);
  const sim = useRef<{ x: number; y: number; a: number; v: number; idx: number; cum: number; t: number; lapT: number; lap: number; secStart: number; sec: number; secTimes: number[]; lapSecs: number[]; rec: number[]; ghost: GhostLap | null; phase: "idle" | "lights" | "run" | "done"; lit: number; frame: number; steps: number; lapTimes: number[]; passed: number; offT: number; warned: boolean; warns: number; valid: boolean; deleted: number; drs: boolean }>(null as never);
  const [hud, setHud] = useState({ phase: "idle" as "idle" | "lights" | "run" | "done", lit: 0, lap: 1, t: 0, delta: null as number | null, secs: ["", "", ""], best: readBests().qual ?? null as number | null, laps: [] as { t: number; ok: boolean }[], newBest: false, warns: 0, grip: 100, drs: false, msg: "" });

  const reset = useCallback(() => {
    const p0 = TRACK.pts[0], p1 = TRACK.pts[3];
    sim.current = { x: p0[0], y: p0[1], a: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), v: 0, idx: 0, cum: 0, t: 0, lapT: 0, lap: 1, secStart: 0, sec: 0, secTimes: [], lapSecs: [], rec: [], ghost: store.get<GhostLap | null>(GHOST_KEY, null), phase: "idle", lit: 0, frame: 0, steps: 0, lapTimes: [], passed: 0, offT: 0, warned: false, warns: 0, valid: true, deleted: 0, drs: false };
  }, []);
  useEffect(() => { reset(); setStatus("Press start, then hold the throttle"); }, [reset, setStatus]);

  const begin = useCallback(() => {
    reset();
    const s = sim.current; s.phase = "lights";
    setHud((h) => ({ ...h, phase: "lights", lit: 0, lap: 1, t: 0, delta: null, secs: ["", "", ""], laps: [], newBest: false }));
    const go = (k: number) => {
      if (!sim.current || sim.current !== s) return;
      s.lit = k; setHud((h) => ({ ...h, lit: k }));
      if (k < 5) window.setTimeout(() => go(k + 1), 480);
      else window.setTimeout(() => { s.phase = "run"; setHud((h) => ({ ...h, phase: "run", lit: 0 })); setStatus(`Lap 1 / ${LAPS}`); }, 500 + Math.random() * 900);
    };
    window.setTimeout(() => go(1), 300);
  }, [reset, setStatus]);

  // input
  useEffect(() => {
    const m = (e: KeyboardEvent, down: boolean) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.current.l = down;
      else if (k === "arrowright" || k === "d") keys.current.r = down;
      else if (k === "arrowup" || k === "w" || k === " ") keys.current.up = down;
      else if (k === "arrowdown" || k === "s") keys.current.down = down;
      else return;
      e.preventDefault();
    };
    const kd = (e: KeyboardEvent) => m(e, true), ku = (e: KeyboardEvent) => m(e, false);
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, []);

  // main loop
  useEffect(() => {
    const canvas = cv.current!, box = wrap.current!, ctx = canvas.getContext("2d")!;
    let raf = 0, last = performance.now(), acc = 0, hudAt = 0;
    const size = { w: 0, h: 0, dpr: 1 };
    const fit = () => {
      const r = box.getBoundingClientRect(); size.dpr = Math.min(2, window.devicePixelRatio || 1);
      size.w = r.width; size.h = r.height; canvas.width = r.width * size.dpr; canvas.height = r.height * size.dpr;
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(box);

    const kerbPath = new Path2D(), path = new Path2D();
    TRACK.pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]))); path.closePath();
    void kerbPath;

    const secOf = (idx: number) => (idx < N / 3 ? 0 : idx < (2 * N) / 3 ? 1 : 2);

    const step = () => {
      const s = sim.current, kb = keys.current;
      if (s.phase !== "run") return;
      const g = WEAR[Math.min(2, s.lap - 1)];
      const th = kb.up || touch.current, br = kb.down, steer = (kb.r ? 1 : 0) - (kb.l ? 1 : 0);
      const off = nearest(s.x, s.y, s.idx).dist > HALF;
      s.drs = th && s.idx >= DRS[0] && s.idx <= DRS[1];
      if (off) { s.offT += STEP; if (s.offT > 0.7 && !s.warned) { s.warned = true; s.warns++; if (s.warns >= 3) { s.valid = false; s.warns = 0; s.deleted++; } } } else { s.offT = 0; s.warned = false; }
      if (th) s.v += ACC * g * (s.drs ? 1.3 : 1) * (1 - s.v / (VMAX + (s.drs ? 70 : 20))) * STEP;
      else s.v -= s.v * COAST * STEP;
      if (br) s.v -= BRAKE * STEP;
      if (steer) s.v -= Math.abs(steer) * s.v * SCRUB * (s.v / VMAX) * STEP; // tyre scrub: lift before the corner
      if (off) { s.v -= s.v * GRASS_DRAG * STEP; if (s.v > GRASS_CAP) s.v -= (s.v - GRASS_CAP) * 4 * STEP; }
      if (s.v < 0) s.v = 0;
      s.a += steer * TURN * (0.5 + 0.5 * g) * Math.min(1, s.v / 80) * (1 - 0.35 * (s.v / VMAX)) * STEP;
      s.x += Math.cos(s.a) * s.v * STEP; s.y += Math.sin(s.a) * s.v * STEP;
      s.t += STEP; s.lapT += STEP; s.steps++;
      // progress
      const n = nearest(s.x, s.y, s.idx); const prev = s.idx; s.idx = n.idx;
      let d = s.idx - prev; if (d < -N / 2) d += N; else if (d > N / 2) d -= N;
      s.cum += d;
      const lapProg = s.cum - (s.lap - 1) * N;
      // sector splits
      if (s.sec < 2 && lapProg >= ((s.sec + 1) * N) / 3) { s.lapSecs.push(s.lapT - s.secStart); s.secStart = s.lapT; s.sec++; }
      if (s.steps % SAMPLE === 0) s.rec.push(s.x, s.y, s.a, Math.max(0, lapProg));
      if (lapProg >= N && s.sec === 2) {
        const T = s.lapT, ok = s.valid; s.lapSecs.push(T - s.secStart); if (ok) s.lapTimes.push(T);
        const bestSecs = store.get<number[] | null>(SECT_KEY, null);
        const cols = s.lapSecs.map((x, i) => (!bestSecs || x <= bestSecs[i] ? "purple" : x <= bestSecs[i] * 1.04 ? "green" : "grey"));
        const ghostT = s.ghost?.t ?? Infinity;
        if (ok && T < ghostT) { s.ghost = { t: T, pts: s.rec.slice() }; store.set(GHOST_KEY, s.ghost); store.set(SECT_KEY, (bestSecs ?? s.lapSecs).map((b, i) => Math.min(b, s.lapSecs[i]))); }
        else if (ok && bestSecs) store.set(SECT_KEY, bestSecs.map((b, i) => Math.min(b, s.lapSecs[i])));
        else if (ok) store.set(SECT_KEY, s.lapSecs);
        s.rec = []; s.lapSecs = []; s.secTimes = []; s.secStart = 0; s.sec = 0; s.lapT = 0; s.lap++; s.valid = true; s.warns = 0; s.warned = false; s.offT = 0;
        setHud((h) => ({ ...h, secs: cols, laps: [...h.laps, { t: T, ok }], msg: ok ? "" : "Lap deleted for track limits" }));
        if (s.lap > LAPS) {
          s.phase = "done";
          const mine = s.lapTimes.length ? Math.min(...s.lapTimes) : Infinity, prevBest = readBests().qual;
          const nb = mine < Infinity && (prevBest === undefined || mine < prevBest);
          if (nb) saveBest("qual", mine);
          setHud((h) => ({ ...h, phase: "done", best: Math.min(mine, prevBest ?? Infinity), newBest: nb }));
          setStatus("Run finished");
        } else setStatus(`Lap ${s.lap} / ${LAPS}`);
      }
      void secOf;
    };

    const ghostAt = (t: number, g: GhostLap) => {
      const f = Math.min(g.pts.length / 4 - 2, Math.max(0, t * 20)), i = Math.floor(f), u = f - i, p = g.pts;
      const lerp = (a: number, b: number) => a + (b - a) * u;
      let da = p[(i + 1) * 4 + 2] - p[i * 4 + 2]; da = Math.atan2(Math.sin(da), Math.cos(da));
      return { x: lerp(p[i * 4], p[(i + 1) * 4]), y: lerp(p[i * 4 + 1], p[(i + 1) * 4 + 1]), a: p[i * 4 + 2] + da * u };
    };
    const ghostTimeAt = (prog: number, g: GhostLap) => {
      let lo = 0, hi = g.pts.length / 4 - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (g.pts[mid * 4 + 3] < prog) lo = mid + 1; else hi = mid; }
      return lo / 20;
    };

    const car = (c: CanvasRenderingContext2D, x: number, y: number, a: number, ghost: boolean) => {
      c.save(); c.translate(x, y); c.rotate(a);
      if (ghost) { c.setLineDash([4, 3]); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.strokeRect(-12, -6, 24, 12); }
      else {
        c.fillStyle = "#D9100A"; c.fillRect(-12, -6, 24, 12);
        c.fillStyle = "#fff"; c.fillRect(-3, -6, 7, 12);
        c.fillStyle = "#0b0b0c"; c.fillRect(8, -5, 4, 10); c.fillRect(-14, -7, 3, 14);
      }
      c.restore();
    };

    const draw = () => {
      const s = sim.current; if (!s) return;
      const { w, h, dpr } = size;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#0b0b0c"; ctx.fillRect(0, 0, w, h);
      const portrait = h > w * 1.1;
      const sc = portrait ? Math.min(w / H, h / W) * 0.94 : Math.min(w / W, h / H) * 0.94;
      ctx.translate(w / 2, h / 2); if (portrait) ctx.rotate(Math.PI / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
      ctx.lineJoin = "round"; ctx.lineCap = "butt";
      ctx.setLineDash([]); ctx.strokeStyle = "#fff"; ctx.lineWidth = HALF * 2 + 12; ctx.stroke(path);
      ctx.setLineDash([14, 14]); ctx.strokeStyle = "#D9100A"; ctx.lineWidth = HALF * 2 + 12; ctx.stroke(path);
      ctx.setLineDash([]); ctx.strokeStyle = "#2a2a2e"; ctx.lineWidth = HALF * 2; ctx.stroke(path);
      ctx.setLineDash([12, 14]); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2; ctx.stroke(path); ctx.setLineDash([]);
      // DRS zone
      ctx.strokeStyle = "rgba(125,34,214,.55)"; ctx.lineWidth = HALF * 2 - 4; ctx.beginPath(); for (let i = DRS[0]; i <= DRS[1]; i++) { const q = TRACK.pts[i]; if (i === DRS[0]) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); } ctx.stroke();
      // start line
      const p0 = TRACK.pts[0], p1 = TRACK.pts[3], a0 = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      ctx.save(); ctx.translate(p0[0], p0[1]); ctx.rotate(a0);
      for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? "#fff" : "#0b0b0c"; ctx.fillRect(-4, -HALF + k * (HALF / 4), 4, HALF / 4); ctx.fillStyle = k % 2 ? "#0b0b0c" : "#fff"; ctx.fillRect(0, -HALF + k * (HALF / 4), 4, HALF / 4); }
      ctx.restore();
      // ghost + car
      let delta: number | null = null;
      if (s.ghost && (s.phase === "run" || s.phase === "lights" || s.phase === "idle")) {
        const gt = s.phase === "run" ? s.lapT : 0; const g = ghostAt(gt, s.ghost); car(ctx, g.x, g.y, g.a, true);
        if (s.phase === "run") { const prog = s.cum - (s.lap - 1) * N; if (prog > 5) delta = s.lapT - ghostTimeAt(prog, s.ghost); }
      }
      car(ctx, s.x, s.y, s.a, false);
      return delta;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      acc += dt; while (acc >= STEP) { step(); acc -= STEP; }
      const delta = draw() ?? null; const s = sim.current;
      if (now - hudAt > 60 && s) { hudAt = now; setHud((h) => (h.phase === "run" ? { ...h, t: s.lapT, lap: Math.min(LAPS, s.lap), delta, warns: s.warns, grip: Math.round(WEAR[Math.min(2, s.lap - 1)] * 100), drs: s.drs } : h)); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [setStatus]);

  const hold = (side: "l" | "r" | null) => () => { keys.current.l = side === "l"; keys.current.r = side === "r"; touch.current = side !== null; };
  const ghostExists = readBests().qual !== undefined;

  return (
    <div className="relative flex h-full min-h-[480px] flex-col bg-[var(--ink)] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gutter pt-4">
        <div>
          <div className="label text-white/60">Current lap · {hud.lap} / {LAPS}</div>
          <div className="mono text-[clamp(36px,7vw,72px)] font-semibold leading-none tabular-nums">{fmtLap(hud.t)}</div>
          {hud.delta !== null && <div className="label mt-2 inline-block -skew-x-12 px-3 py-1 text-white" style={{ background: hud.delta <= 0 ? "#12a150" : "var(--accent)" }}>{hud.delta <= 0 ? "−" : "+"}{Math.abs(hud.delta).toFixed(2)} vs ghost</div>}
        </div>
        <div className="text-right">
          <div className="label text-white/60">Pole target <span className="mono text-white">{fmtLap(POLE_LAP)}</span></div><div className="label mt-2 text-white/60">Your best lap</div>
          <div className="mono text-[clamp(22px,4vw,40px)] font-semibold leading-none tabular-nums">{hud.best ? fmtLap(hud.best) : "–:––.––"}</div>
          <div className="mt-2 flex w-[clamp(120px,22vw,280px)] gap-1.5">{hud.secs.map((c, i) => <span key={i} className="h-[7px] flex-1" style={{ background: c === "purple" ? "#7D22D6" : c === "green" ? "#12a150" : c === "grey" ? "#555" : "#222" }} />)}</div>
          <div className="label mt-1 text-white/50">S1 · S2 · S3</div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-[78px] left-0 z-10 gutter hidden sm:block">
        <div className="label text-white/60">Tyres</div><div className="mt-1 h-[10px] w-[180px] bg-white/15"><div className="h-full bg-[var(--accent)]" style={{ width: `${hud.grip}%` }} /></div>
        <div className="mono mt-1 text-[12px] text-white/70">{hud.grip} % grip{hud.lap < LAPS ? " · the next lap is slower" : ""}</div>
        <div className="label mt-4 text-white/60">Track limits</div><div className="mono mt-1 text-[14px]">{[0, 1, 2].map((k) => (k < hud.warns ? "●" : "○")).join(" ")} <span className="text-white/60">{hud.warns} of 3 warnings</span></div>
        {hud.drs && <div className="label mt-3 inline-block -skew-x-12 bg-[#7D22D6] px-3 py-1 text-white">DRS open</div>}
      </div>
      {hud.msg && <div className="pointer-events-none absolute inset-x-0 top-[28%] z-10 text-center"><span className="label -skew-x-12 inline-block bg-[var(--accent)] px-4 py-2 text-white">{hud.msg}</span></div>}
      <div ref={wrap} className="relative min-h-0 flex-1"
        onPointerDown={(e) => { if (e.pointerType === "mouse") return; if (hud.phase !== "run") return; const r = e.currentTarget.getBoundingClientRect(); hold(e.clientX < r.left + r.width / 2 ? "l" : "r")(); }}
        onPointerUp={hold(null)} onPointerCancel={hold(null)} onPointerLeave={(e) => e.pointerType !== "mouse" && hold(null)()}
        style={{ touchAction: "none" }}>
        <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-label="Circuit" />
        {hud.phase === "lights" && <div className="absolute inset-x-0 top-[18%] flex justify-center gap-3" aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <span key={k} className="h-9 w-9 rounded-full border-[3px] border-white md:h-12 md:w-12" style={{ background: hud.lit >= k ? "var(--accent)" : "#1d1d21" }} />)}</div>}
        {(hud.phase === "idle" || hud.phase === "done") && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-4">
            <div className="w-full max-w-[460px] border-[3px] border-white bg-[var(--ink)] p-6 text-center" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
              {hud.phase === "done" ? (
                <>
                  <div className="label text-[var(--accent)]">{hud.newBest ? "New best lap" : "Run finished"}{hud.newBest && hud.best !== null && hud.best <= POLE_LAP ? " · pole lap" : ""}</div>
                  <div className="disp mt-2 text-[clamp(34px,6vw,54px)] leading-none">{hud.laps.some((l) => l.ok) ? fmtLap(Math.min(...hud.laps.filter((l) => l.ok).map((l) => l.t))) : "No valid lap"}</div>
                  <ul className="mono mt-4 grid gap-1 text-[13px] text-white/75">{hud.laps.map((l, i) => <li key={i} className={l.ok ? "" : "text-[var(--accent)] line-through"}>Lap {i + 1} · {fmtLap(l.t)}{l.ok ? "" : " · deleted"}</li>)}</ul>
                  <p className="mt-3 text-[14px] text-white/70">{hud.newBest ? "That lap is now the ghost. Try to beat it." : "The ghost is still your best. One more run?"}</p>
                </>
              ) : (
                <>
                  <div className="disp text-[clamp(28px,5vw,44px)] leading-none">Three laps</div>
                  <p className="mt-3 text-[15px] text-white/75">Stay on the tarmac: three track-limit warnings delete a lap. Tyres wear, so each lap is slower. Hold throttle through the purple strip for DRS. Steering at full speed scrubs speed, so lift before a corner.{ghostExists ? " The dashed outline is the ghost of your best lap." : " Your best lap becomes the ghost for next time."}</p>
                </>
              )}
              <Btn dark onClick={begin} className="mt-5">{hud.phase === "done" ? "Go again" : "Start"}</Btn>
              {!reduced() && <p className="mono mt-4 text-[11px] text-white/45">Best lap saved in this browser only.</p>}
            </div>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap justify-center gap-3 gutter pb-5 pt-2">
        {["← → steer", "hold ↑ throttle", "↓ brake", "purple strip: DRS boost", "on a phone: tap and hold left or right"].map((t) => <span key={t} className="mono border-2 border-white/80 px-3 py-2 text-[11px] uppercase tracking-[0.08em]">{t}</span>)}
      </div>
    </div>
  );
}
