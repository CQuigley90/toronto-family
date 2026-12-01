"use client";
import { useEffect, useRef, useState } from "react";

/* "Read it to me": the phone or computer reads the chapter aloud, for anyone who'd rather listen. */
export function Listen({ text, title }: { text: string; title: string }) {
  const [ok, setOk] = useState(false);
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const queue = useRef<SpeechSynthesisUtterance[]>([]);
  useEffect(() => { setOk(typeof window !== "undefined" && "speechSynthesis" in window); return () => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } }; }, []);
  useEffect(() => { try { window.speechSynthesis.cancel(); } catch { /* ignore */ } setState("idle"); }, [text]);
  if (!ok) return null;

  const voice = () => {
    const vs = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
    return vs.find((v) => /Samantha|Karen|Moira|Google US English|Natural/i.test(v.name)) ?? vs[0];
  };
  const play = () => {
    const s = window.speechSynthesis;
    if (state === "paused") { s.resume(); setState("playing"); return; }
    s.cancel();
    // Speak paragraph by paragraph: long single utterances stop early in some browsers.
    const parts = [title, ...text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean)];
    const v = voice();
    queue.current = parts.map((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      if (v) u.voice = v;
      u.rate = 0.95;
      if (i === parts.length - 1) u.onend = () => setState("idle");
      return u;
    });
    queue.current.forEach((u) => s.speak(u));
    setState("playing");
  };
  return (
    <div className="listen">
      {state !== "playing"
        ? <button className="btn ghost" onClick={play}>{state === "paused" ? "Keep listening" : "Read it to me"}</button>
        : <button className="btn ghost" onClick={() => { window.speechSynthesis.pause(); setState("paused"); }}>Pause</button>}
      {state !== "idle" && <button className="link-btn" onClick={() => { window.speechSynthesis.cancel(); setState("idle"); }}>Stop</button>}
    </div>
  );
}
