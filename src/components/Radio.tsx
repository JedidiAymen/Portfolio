import { useEffect, useRef, useState } from "react";

/* Team radio: a short message from the driver to the pit wall. If a clip named after the project exists in
   src/assets/radio it plays that; otherwise the visitor's browser reads the message aloud. */
const clips = import.meta.glob("../assets/radio/*.{mp3,m4a,ogg,wav}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const clipFor = (slug: string) => Object.entries(clips).find(([p]) => p.split("/").pop()!.replace(/\.\w+$/, "") === slug)?.[1];
const BARS = Array.from({ length: 44 }, (_, i) => 18 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 70));

export default function Radio({ slug, text }: { slug: string; text: string }) {
  const [on, setOn] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const src = clipFor(slug);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  const stop = () => { audio.current?.pause(); audio.current = null; if (canSpeak) speechSynthesis.cancel(); setOn(false); };
  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { stop(); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = () => {
    if (on) return stop();
    setOn(true);
    if (src) {
      const a = new Audio(src); audio.current = a; a.onended = () => setOn(false); a.onerror = () => setOn(false);
      a.play().catch(() => setOn(false));
    } else if (canSpeak) {
      const u = new SpeechSynthesisUtterance(text);
      const vs = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
      u.voice = vs.find((v) => /Daniel|Google UK English Male|Arthur|Aaron|Guy/i.test(v.name)) ?? vs.find((v) => v.lang === "en-GB") ?? vs[0] ?? null;
      u.rate = 1.04; u.pitch = 0.9; u.onend = () => setOn(false); u.onerror = () => setOn(false);
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } else setOn(false);
  };

  return (
    <aside aria-label="Team radio" className="mt-14 grid max-w-[880px] grid-cols-[auto_1fr] border-[3px] border-[var(--ink)] bg-[var(--ink)] text-white" style={{ boxShadow: "8px 8px 0 var(--accent)" }}>
      <div className="flex flex-col justify-between bg-[var(--accent)] px-4 py-4">
        <span className="label -skew-x-12 bg-white px-2 py-0.5 text-[10px] text-[var(--ink)]">Team radio</span>
        <span className="disp mt-6 text-[28px] leading-none md:text-[40px]">CH 1</span>
      </div>
      <div className="min-w-0 p-5 md:p-6">
        <div className="mono flex items-center justify-between text-[11px] tracking-[0.12em] text-white/55"><span>DRIVER → PIT WALL</span><span className={on ? "text-[var(--accent)]" : ""}>{on ? "● LIVE" : "○ STANDBY"}</span></div>
        <p className="mt-3 text-[17px] leading-relaxed md:text-[19px]">“{text}”</p>
        <div className="mt-5 flex items-center gap-4">
          {(src || canSpeak) && (
            <button onClick={play} aria-label={on ? "Stop the radio message" : "Play the radio message"} className="flex h-12 w-12 shrink-0 items-center justify-center border-[3px] border-white bg-[var(--accent)] transition-transform hover:-translate-y-0.5">
              {on ? <span className="block h-3.5 w-3.5 bg-white" /> : <span className="ml-0.5 block h-0 w-0 border-y-[8px] border-l-[13px] border-y-transparent border-l-white" />}
            </button>
          )}
          <div className={`wv flex h-10 flex-1 items-center gap-[3px] overflow-hidden ${on ? "on" : ""}`} aria-hidden="true">
            {BARS.map((h, i) => <span key={i} className="block w-[3px] shrink-0 bg-white/80" style={{ height: `${h}%`, animationDelay: `${(i % 9) * 0.08}s` }} />)}
          </div>
        </div>
      </div>
    </aside>
  );
}
