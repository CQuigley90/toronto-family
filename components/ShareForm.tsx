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
type SR = { continuous: boolean; interimResults: boolean; lang: string; start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null; onerror: ((e?: { error?: string }) => void) | null };
const speechApi = () => (typeof window === "undefined" ? null : ((window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition ?? null));

/* Phones and tablets give the microphone to one thing at a time, so writing out words while recording makes one or both fail there. */
const handheld = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Shrink a photo before upload (phones take huge ones): longest side `max`, or a centred square when `square`. */
async function shrink(file: File, max: number, square = false): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const side = Math.min(bmp.width, bmp.height);
    const [sw, sh] = square ? [side, side] : [bmp.width, bmp.height];
    const sx = square ? (bmp.width - side) / 2 : 0, sy = square ? (bmp.height - side) / 2 : 0;
    const scale = Math.min(1, max / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
    c.getContext("2d")!.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.85));
  } catch { return file; }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const safe = (n: string) => n.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "file";

export function ShareForm({ people, identities, kind = "memory", initialAbout = [] }: { people: PersonOpt[]; identities: Identity[]; kind?: "memory" | "detail" | "photo"; initialAbout?: string[] }) {
  const detail = kind === "detail", photo = kind === "photo";
  const { me, ready } = useMe();
  const [id] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  const [about, setAbout] = useState<string[]>(initialAbout);
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [clips, setClips] = useState<Clip[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const previews = useMemo(() => files.map((f) => (f.type.startsWith("image/") ? URL.createObjectURL(f) : "")), [files]);
  useEffect(() => () => previews.forEach((u) => u && URL.revokeObjectURL(u)), [previews]);
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [secs, setSecs] = useState(0);
  const [live, setLive] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [posted, setPosted] = useState<{ id: string; about: string[] } | null>(null);
  const [canTranscribe, setCanTranscribe] = useState(false);
  const rec = useRef<Rec | null>(null);
  const honey = useRef<HTMLInputElement>(null);

  const attempt = useRef(0); // goes up whenever a start is cancelled, so a late microphone is let go

  useEffect(() => { setCanTranscribe(Boolean(speechApi()) && !handheld()); }, []);
  useEffect(() => () => { attempt.current++; rec.current?.stop(); }, []);

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t.length < 2 ? [] : people.filter((p) => !about.includes(p.id) && `${p.name} ${p.relation}`.toLowerCase().includes(t)).slice(0, 8);
  }, [q, people, about]);
  const byId = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people]);

  function cancelStart() { attempt.current++; setStarting(false); }

  async function startRecording() {
    if (rec.current || starting) return;
    const mine = ++attempt.current;
    setMsg(""); setStarting(true);
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch {
      if (mine !== attempt.current) return;
      setStarting(false);
      setMsg("The microphone isn't available. Allow microphone access for this site in your browser settings, or write your memory below instead.");
      return;
    }
    const letGo = () => stream.getTracks().forEach((t) => t.stop());
    if (mine !== attempt.current) { letGo(); return; }

    const chunks: Blob[] = [];
    let mr: MediaRecorder, type = "";
    const started = Date.now();
    let ended = 0, saved = false;
    const saveClip = () => {
      if (saved) return;
      saved = true; letGo();
      const blob = new Blob(chunks, { type: mr.mimeType || type || "audio/webm" });
      if (blob.size) setClips((c) => [...c, { blob, url: URL.createObjectURL(blob), type: blob.type, seconds: ((ended || Date.now()) - started) / 1000 }]);
      else setMsg("Nothing was recorded. Check that no other app is using the microphone, then try again.");
    };
    try {
      type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      mr.onstop = () => { rec.current?.stop(); saveClip(); };
      mr.onerror = () => rec.current?.stop();
      mr.start(1000);
    } catch {
      letGo(); setStarting(false);
      setMsg("Recording didn't start on this device. Try again, or write your memory below instead.");
      return;
    }

    // Write out the words as they're spoken, on computers whose browser can. If it keeps failing, give up on the words, never on the recording.
    let sr: SR | null = null, keep = true, finals = "", latest = "", began = 0, fails = 0;
    let again: ReturnType<typeof setTimeout> | undefined;
    const Api = handheld() ? null : speechApi();
    if (Api) {
      try {
        sr = new Api();
        sr.continuous = true; sr.interimResults = true; sr.lang = "en-US";
        sr.onresult = (e) => {
          if (!keep) return;
          fails = 0;
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finals += `${r[0].transcript.trim()} `; else interim += r[0].transcript;
          }
          latest = `${finals}${interim}`;
          setLive(latest);
        };
        sr.onerror = (e) => { if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e?.error ?? "")) fails = 99; };
        sr.onend = () => {
          if (latest) { finals = `${latest.trim()} `; }
          fails = Date.now() - began < 2000 ? fails + 1 : 0;
          if (!keep || fails > 3) return;
          again = setTimeout(() => { began = Date.now(); try { if (keep) sr?.start(); } catch { /* the words stop; the recording goes on */ } }, 500);
        };
        began = Date.now();
        sr.start();
      } catch { sr = null; }
    }
    const timer = setInterval(() => setSecs((Date.now() - started) / 1000), 500);
    rec.current = {
      stop: () => {
        // The button answers first; whatever the device does after that can't hold it up.
        rec.current = null; keep = false; ended = Date.now();
        clearInterval(timer); clearTimeout(again);
        setRecording(false); setLive("");
        const words = latest.trim();
        if (words) setText((t) => (t.trim() ? `${t.trim()}\n\n${words}` : words));
        try { sr?.stop(); } catch { /* ignore */ }
        try { if (mr.state !== "inactive") mr.stop(); } catch { /* saved below */ }
        setTimeout(saveClip, 1500); // some phones never say they've stopped: keep what was recorded and let the microphone go
      },
    };
    // A phone call or another app can take the microphone away: keep what was recorded so far.
    stream.getAudioTracks().forEach((t) => { t.onended = () => rec.current?.stop(); });
    setSecs(0); setLive(""); setStarting(false); setRecording(true);
  }

  async function send() {
    if (!me || !id) return;
    if (photo && !files.some((f) => f.type.startsWith("image/"))) { setMsg("Choose a photo first."); return; }
    if (photo && !about.length) { setMsg("Pick who is in the photo."); return; }
    if (!text.trim() && !clips.length && !files.length) { setMsg(detail ? "Write or record what you know before adding it." : "Add a recording, some writing or a photo before sharing."); return; }
    setState("sending"); setMsg("");
    try {
      const media: { pathname: string; contentType: string; name?: string; thumb?: boolean }[] = [];
      let n = 0;
      for (const c of clips) {
        n++;
        const ext = c.type.includes("mp4") ? "m4a" : "webm";
        const r = await upload(`media/${id}/recording-${n}.${ext}`, c.blob, { access: "private", handleUploadUrl: "/api/upload", contentType: c.type.split(";")[0] });
        media.push({ pathname: r.pathname, contentType: c.type.split(";")[0], name: `Recording ${n}` });
      }
      for (const f of files) {
        n++;
        if (f.type.startsWith("image/")) {
          const base = safe(f.name.replace(/\.[^.]+$/, ""));
          const big = await shrink(f, 2000);
          const r = await upload(`media/${id}/${n}-${base}.jpg`, big, { access: "private", handleUploadUrl: "/api/upload", contentType: "image/jpeg" });
          media.push({ pathname: r.pathname, contentType: "image/jpeg", name: f.name });
          if (photo) {
            const small = await shrink(f, 240, true);
            const t = await upload(`media/${id}/${n}-${base}-small.jpg`, small, { access: "private", handleUploadUrl: "/api/upload", contentType: "image/jpeg" });
            media.push({ pathname: t.pathname, contentType: "image/jpeg", name: f.name, thumb: true } as never);
          }
        } else {
          const r = await upload(`media/${id}/${n}-${safe(f.name)}`, f, { access: "private", handleUploadUrl: "/api/upload", contentType: f.type || undefined });
          media.push({ pathname: r.pathname, contentType: f.type || "application/octet-stream", name: f.name });
        }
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
        <p>{photo ? "Your photo" : detail ? "What you added" : "Your memory"} is now in the family app{posted?.about.length ? <>, on {posted.about.map((a, i) => <span key={a}>{i > 0 && (i === posted.about.length - 1 ? " and " : ", ")}{byId[a]?.name.split(" ")[0]}&apos;s</span>)} page</> : null}. You can edit or delete it later from this device.</p>
        <p className="row">
          <Link href={posted?.about[0] ? `/people/${posted.about[0]}#m-${posted.id}` : `/memories#m-${posted?.id}`} className="btn">See it</Link>
          <a href={photo ? "/photo" : detail ? "/add" : "/share"} className="link-btn">{photo ? "Add another photo" : detail ? "Add something else" : "Share another memory"}</a>
        </p>
      </section>
    );
  }
  const busy = state === "sending";
  return (
    <form className="share" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <p className="share-from">Sharing as <strong>{me.name}</strong>{me.relation ? `, ${me.relation}` : ""}. <Link href="/me">Not you?</Link></p>

{photo && <>
      <fieldset>
        <legend>{photo ? "Choose the photo" : "Photos or papers"}</legend>
        <p className="hint">{photo ? "An old snapshot, a wedding picture, a portrait. It becomes their picture on the tree; add as many as you like over time." : detail ? "Optional. A photo of a certificate, an obituary, a family Bible page or anything that backs it up." : "Optional. Old photos, letters, certificates, a page from a family Bible."}</p>
        <label className="file-pick">
          <input type="file" accept={photo ? "image/*" : "image/*,application/pdf"} multiple={!photo} onChange={(e) => { const add = Array.from(e.target.files ?? []); setFiles((f) => (photo ? add.slice(0, 1) : [...f, ...add].slice(0, 10))); e.target.value = ""; }} />
          <span className="btn ghost">{files.length && photo ? "Choose a different photo" : photo ? "Choose a photo" : "Add photos or papers"}</span>
        </label>
        {files.length > 0 && (
          <ul className="thumbs">{files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              {f.type.startsWith("image/") ? <img src={previews[i]} alt="" /> : <span className="doc">{f.name}</span>}
              <button type="button" className="link-btn" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}>Remove</button>
            </li>
          ))}</ul>
        )}
      </fieldset>
</>}
      <fieldset>
        <legend>{photo ? "Who is in it?" : "Who is it about?"}</legend>
        <p className="hint">{photo ? "Pick everyone in the photo. The first person you pick gets it as their picture on the tree." : detail ? "Pick the person, or yourself. Leave it empty if it's about the family in general." : "Optional. Add anyone in the tree your memory is about."}</p>
        {me.personId && !about.includes(me.personId) && <button type="button" className="link-btn" onClick={() => setAbout((x) => [...x, me.personId!])}>It&apos;s about me</button>}
        {about.length > 0 && (
          <ul className="chips">{about.map((a) => <li key={a}>{byId[a]?.name}<button type="button" onClick={() => setAbout((x) => x.filter((y) => y !== a))} aria-label={`Remove ${byId[a]?.name}`}>×</button></li>)}</ul>
        )}
        <div className="pick">
          <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a name" aria-label="Find a person" autoComplete="off" />
          {hits.length > 0 && <ul>{hits.map((p) => <li key={p.id}><button type="button" onClick={() => { setAbout((x) => [...x, p.id]); setQ(""); }}><strong>{p.name}</strong><em>{p.relation}</em></button></li>)}</ul>}
        </div>
      </fieldset>

      {!photo && <fieldset>
        <legend>{detail ? "Say it out loud" : "Tell it out loud"}</legend>
        <p className="hint">{canTranscribe ? "Tap record and talk. Your words are written out below as you speak, and the recording is kept too." : "Tap record and talk, then tap again to stop. The recording is kept so Collin can write it out. To see your words as you talk instead, tap the box below and use the microphone on your keyboard."}</p>
        {starting ? (
          <button type="button" className="rec" onClick={cancelStart}><span className="dot" />Starting the microphone… tap to cancel</button>
        ) : !recording ? (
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
      </fieldset>}

      <fieldset>
        <legend>{photo ? "Say something about it" : "Or write it"}</legend>
        {!detail && !photo && <label className="lab"><span>A title <span className="hint">(optional)</span></span><input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example: Sunday dinners in Garfield" maxLength={160} /></label>}
        <label className="lab">{photo ? <span>Caption <span className="hint">(optional)</span></span> : detail ? "What should we add or correct?" : "Your memory"}<textarea className="field" value={text} onChange={(e) => setText(e.target.value)} rows={photo ? 3 : detail ? 6 : 9} placeholder={photo ? "Who, where and when, if you know. For example: Raymond and Rose Marie on their wedding day, 1960s." : detail ? "Birthdays, where someone was born or lived, who they married, their children, their work, a name spelled wrong, a date that's off. Say how you know, if you can." : "Names, places and years help, but anything you remember is welcome."} /></label>
        {text && clips.length > 0 && <p className="hint">Check the written-out words above and fix anything the phone heard wrong.</p>}
      </fieldset>

{!photo && <>
      <fieldset>
        <legend>{photo ? "Choose the photo" : "Photos or papers"}</legend>
        <p className="hint">{photo ? "An old snapshot, a wedding picture, a portrait. It becomes their picture on the tree; add as many as you like over time." : detail ? "Optional. A photo of a certificate, an obituary, a family Bible page or anything that backs it up." : "Optional. Old photos, letters, certificates, a page from a family Bible."}</p>
        <label className="file-pick">
          <input type="file" accept={photo ? "image/*" : "image/*,application/pdf"} multiple={!photo} onChange={(e) => { const add = Array.from(e.target.files ?? []); setFiles((f) => (photo ? add.slice(0, 1) : [...f, ...add].slice(0, 10))); e.target.value = ""; }} />
          <span className="btn ghost">{files.length && photo ? "Choose a different photo" : photo ? "Choose a photo" : "Add photos or papers"}</span>
        </label>
        {files.length > 0 && (
          <ul className="thumbs">{files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              {f.type.startsWith("image/") ? <img src={previews[i]} alt="" /> : <span className="doc">{f.name}</span>}
              <button type="button" className="link-btn" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}>Remove</button>
            </li>
          ))}</ul>
        )}
      </fieldset>
</>}
      <input ref={honey} name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      {msg && <p className="error" role="alert">{msg}</p>}
      <button className="btn big" type="submit" disabled={busy || recording || starting}>{busy ? "Sharing…" : photo ? "Add the photo" : detail ? "Add it" : "Share it"}</button>
      <p className="hint">{photo ? "It shows on the tree and on their page right away, credited to you." : detail ? "It shows on that person's page right away, credited to you, and Collin adds it to the family research." : "It appears in the app right away for the family to see."} You can edit or delete it later from this device.</p>
    </form>
  );
}
