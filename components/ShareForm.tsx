"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { useMe, WhoPicker } from "./Who";
import { rememberKey } from "./MineControls";
import type { Identity } from "@/lib/data";

type PersonOpt = { id: string; name: string; relation: string };
type Clip = { blob: Blob; url: string; type: string; seconds: number };
type Rec = { stop: () => void };

/* Browsers that write out speech as you talk (Chrome, Safari on iPhone and Mac). */
type SR = { continuous: boolean; interimResults: boolean; lang: string; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
const speechApi = () => (typeof window === "undefined" ? null : ((window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition ?? null));

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const safe = (n: string) => n.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "file";

export function ShareForm({ people, identities, kind = "memory", initialAbout = [] }: { people: PersonOpt[]; identities: Identity[]; kind?: "memory" | "detail"; initialAbout?: string[] }) {
  const detail = kind === "detail";
  const { me, ready } = useMe();
  const [id] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  const [about, setAbout] = useState<string[]>(initialAbout);
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [clips, setClips] = useState<Clip[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [live, setLive] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [posted, setPosted] = useState<{ id: string; about: string[] } | null>(null);
  const [canTranscribe, setCanTranscribe] = useState(false);
  const rec = useRef<Rec | null>(null);
  const honey = useRef<HTMLInputElement>(null);

  useEffect(() => { setCanTranscribe(Boolean(speechApi())); }, []);
  useEffect(() => () => rec.current?.stop(), []);

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t.length < 2 ? [] : people.filter((p) => !about.includes(p.id) && `${p.name} ${p.relation}`.toLowerCase().includes(t)).slice(0, 8);
  }, [q, people, about]);
  const byId = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people]);

  async function startRecording() {
    setMsg("");
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch {
      setMsg("The microphone isn't available. Allow microphone access for this site in your browser settings, or write your memory below instead.");
      return;
    }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
    const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    const started = Date.now();
    mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: mr.mimeType || type || "audio/webm" });
      if (blob.size) setClips((c) => [...c, { blob, url: URL.createObjectURL(blob), type: blob.type, seconds: (Date.now() - started) / 1000 }]);
    };
    mr.start(1000);

    // Write out the words as they're spoken, where the browser can.
    let sr: SR | null = null, keep = true, finals = "";
    const Api = speechApi();
    if (Api) {
      try {
        sr = new Api();
        sr.continuous = true; sr.interimResults = true; sr.lang = "en-US";
        sr.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finals += `${r[0].transcript.trim()} `; else interim += r[0].transcript;
          }
          setLive(`${finals}${interim}`);
        };
        sr.onend = () => { if (keep) { try { sr?.start(); } catch { /* stopped */ } } };
        sr.onerror = () => { /* keep recording audio even if the words can't be written out */ };
        sr.start();
      } catch { sr = null; }
    }
    const timer = setInterval(() => setSecs((Date.now() - started) / 1000), 500);
    setRecording(true); setSecs(0); setLive("");
    rec.current = {
      stop: () => {
        keep = false; clearInterval(timer);
        try { sr?.stop(); } catch { /* ignore */ }
        if (mr.state !== "inactive") mr.stop();
        setRecording(false);
        const words = finals.trim();
        if (words) setText((t) => (t.trim() ? `${t.trim()}\n\n${words}` : words));
        setLive("");
        rec.current = null;
      },
    };
  }

  async function send() {
    if (!me || !id) return;
    if (!text.trim() && !clips.length && !files.length) { setMsg(detail ? "Write or record what you know before adding it." : "Add a recording, some writing or a photo before sharing."); return; }
    setState("sending"); setMsg("");
    try {
      const media: { pathname: string; contentType: string; name?: string }[] = [];
      let n = 0;
      for (const c of clips) {
        n++;
        const ext = c.type.includes("mp4") ? "m4a" : "webm";
        const r = await upload(`media/${id}/recording-${n}.${ext}`, c.blob, { access: "private", handleUploadUrl: "/api/upload", contentType: c.type.split(";")[0] });
        media.push({ pathname: r.pathname, contentType: c.type.split(";")[0], name: `Recording ${n}` });
      }
      for (const f of files) {
        n++;
        const r = await upload(`media/${id}/${n}-${safe(f.name)}`, f, { access: "private", handleUploadUrl: "/api/upload", contentType: f.type || undefined });
        media.push({ pathname: r.pathname, contentType: f.type || "application/octet-stream", name: f.name });
      }
      const res = await fetch("/api/memories", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, kind, from: me, about, title, text, media, website: honey.current?.value ?? "" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "That didn't go through.");
      if (j.editKey) rememberKey(id, j.editKey);
      setPosted({ id, about: j.about ?? [] });
      setState("sent");
    } catch (e) {
      setState("error");
      setMsg(`${(e as Error).message} Your memory is still here; try sharing again.`);
    }
  }

  if (!ready) return null;
  if (!me) {
    return (
      <section className="share-step">
        <h2>First, who are you?</h2>
        <p className="muted">Pick yourself so what you add is credited to you.</p>
        <WhoPicker options={identities} />
      </section>
    );
  }
  if (state === "sent") {
    return (
      <section className="share-done">
        <h2>Thank you, {me.name.split(" ")[0]}.</h2>
        <p>{detail ? "What you added" : "Your memory"} is now in the family app{posted?.about.length ? <>, on {posted.about.map((a, i) => <span key={a}>{i > 0 && (i === posted.about.length - 1 ? " and " : ", ")}{byId[a]?.name.split(" ")[0]}&apos;s</span>)} page</> : null}. You can edit or delete it later from this device.</p>
        <p className="row">
          <Link href={posted?.about[0] ? `/people/${posted.about[0]}#m-${posted.id}` : `/memories#m-${posted?.id}`} className="btn">See it</Link>
          <a href={detail ? "/add" : "/share"} className="link-btn">{detail ? "Add something else" : "Share another memory"}</a>
        </p>
      </section>
    );
  }
  const busy = state === "sending";
  return (
    <form className="share" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <p className="share-from">Sharing as <strong>{me.name}</strong>{me.relation ? `, ${me.relation}` : ""}. <Link href="/me">Not you?</Link></p>

      <fieldset>
        <legend>{detail ? "Who is it about?" : "Who is it about?"}</legend>
        <p className="hint">{detail ? "Pick the person, or yourself. Leave it empty if it's about the family in general." : "Optional. Add anyone in the tree your memory is about."}</p>
        {me.personId && !about.includes(me.personId) && <button type="button" className="link-btn" onClick={() => setAbout((x) => [...x, me.personId!])}>It&apos;s about me</button>}
        {about.length > 0 && (
          <ul className="chips">{about.map((a) => <li key={a}>{byId[a]?.name}<button type="button" onClick={() => setAbout((x) => x.filter((y) => y !== a))} aria-label={`Remove ${byId[a]?.name}`}>×</button></li>)}</ul>
        )}
        <div className="pick">
          <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" aria-label="Find a person" autoComplete="off" />
          {hits.length > 0 && <ul>{hits.map((p) => <li key={p.id}><button type="button" onClick={() => { setAbout((x) => [...x, p.id]); setQ(""); }}><strong>{p.name}</strong><em>{p.relation}</em></button></li>)}</ul>}
        </div>
      </fieldset>

      <fieldset>
        <legend>{detail ? "Say it out loud" : "Tell it out loud"}</legend>
        <p className="hint">{canTranscribe ? "Tap record and talk. Your words are written out below as you speak, and the recording is kept too." : "Tap record and talk. The recording is kept so Collin can write it out."}</p>
        {!recording ? (
          <button type="button" className="rec" onClick={startRecording} disabled={busy}><span className="dot" />{clips.length ? "Record more" : "Record"}</button>
        ) : (
          <button type="button" className="rec on" onClick={() => rec.current?.stop()}><span className="dot" />Stop recording · {fmt(secs)}</button>
        )}
        {recording && live && <p className="live">{live}</p>}
        {clips.length > 0 && (
          <ul className="clips">{clips.map((c, i) => (
            <li key={c.url}><audio controls src={c.url} preload="metadata" /><span>{fmt(c.seconds)}</span><button type="button" className="link-btn" onClick={() => setClips((x) => x.filter((_, j) => j !== i))}>Remove</button></li>
          ))}</ul>
        )}
      </fieldset>

      <fieldset>
        <legend>Or write it</legend>
        {!detail && <label className="lab"><span>A title <span className="hint">(optional)</span></span><input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: Sunday dinners in Garfield" maxLength={160} /></label>}
        <label className="lab">{detail ? "What should we add or correct?" : "Your memory"}<textarea className="field" value={text} onChange={(e) => setText(e.target.value)} rows={detail ? 6 : 9} placeholder={detail ? "Birthdays, where someone was born or lived, who they married, their children, their work, a name spelled wrong, a date that's off. Say how you know, if you can." : "Names, places and years help, but anything you remember is welcome."} /></label>
        {text && clips.length > 0 && <p className="hint">Check the written-out words above and fix anything the phone heard wrong.</p>}
      </fieldset>

      <fieldset>
        <legend>Photos or papers</legend>
        <p className="hint">{detail ? "Optional. A photo of a certificate, an obituary, a family Bible page or anything that backs it up." : "Optional. Old photos, letters, certificates, a page from a family Bible."}</p>
        <input type="file" accept="image/*,application/pdf" multiple onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? [])].slice(0, 10))} />
        {files.length > 0 && <ul className="files">{files.map((f, i) => <li key={`${f.name}-${i}`}>{f.name}<button type="button" className="link-btn" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}>Remove</button></li>)}</ul>}
      </fieldset>

      <input ref={honey} name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      {msg && <p className="error" role="alert">{msg}</p>}
      <button className="btn big" type="submit" disabled={busy || recording}>{busy ? "Sharing…" : detail ? "Add it" : "Share it"}</button>
      <p className="hint">{detail ? "It shows on that person's page right away, credited to you, and Collin adds it to the family research." : "It appears in the app right away for the family to see."} You can edit or delete it later from this device.</p>
    </form>
  );
}
