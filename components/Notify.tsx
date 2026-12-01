"use client";
import { useCallback, useEffect, useState } from "react";
import { useMe } from "./Who";

/*
 * Notifications when the family shares something. On iPhone and iPad they only work once the app
 * is saved to the Home Screen; on Android and computers they work in the browser too.
 */

type State = "loading" | "unsupported" | "install" | "off" | "on" | "blocked";
const SEEN = "tf_notify_seen";

const standalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const key = async () => {
  const k: string = (await (await fetch("/api/push")).json()).key;
  const b = (k + "=".repeat((4 - (k.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
};

export function ServiceWorker() {
  useEffect(() => { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  return null;
}

export function useNotify() {
  const { me } = useMe();
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const check = useCallback(async () => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setState(ios() && !standalone() ? "install" : "unsupported"); return; }
    if (ios() && !standalone()) { setState("install"); return; }
    if (Notification.permission === "denied") { setState("blocked"); return; }
    const reg = await navigator.serviceWorker.ready;
    setState((await reg.pushManager.getSubscription()) ? "on" : "off");
  }, []);
  useEffect(() => { check().catch(() => setState("unsupported")); }, [check]);

  const turnOn = async () => {
    setBusy(true); setError("");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      if ((await Notification.requestPermission()) !== "granted") { setState(Notification.permission === "denied" ? "blocked" : "off"); return; }
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: await key() }));
      const r = await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sub: sub.toJSON(), personId: me?.personId, name: me?.name }) });
      if (!r.ok) throw new Error();
      setState("on");
    } catch { setError("That didn't work. Try again in a moment."); }
    finally { setBusy(false); try { localStorage.setItem(SEEN, "1"); } catch { /* ignore */ } }
  };
  const turnOff = async () => {
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (sub) { await fetch("/api/push", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }); await sub.unsubscribe(); }
      setState("off");
    } finally { setBusy(false); }
  };
  return { state, busy, error, turnOn, turnOff };
}

/** The setting, on the "Who are you?" page. */
export function NotifySetting() {
  const { state, busy, error, turnOn, turnOff } = useNotify();
  if (state === "loading" || state === "unsupported") return null;
  return (
    <section className="section notify-setting">
      <h2>Notifications</h2>
      {state === "install" && <p>To get a notification when someone in the family shares a memory or a photo, save this app to your Home Screen first: tap the Share button <span aria-hidden="true">(the square with an arrow)</span>, then <strong>Add to Home Screen</strong>. Open it from there and come back to this page.</p>}
      {state === "off" && <><p>Get a notification on this {ios() ? "phone" : "device"} when someone in the family shares a memory, a photo or new details.</p><button className="btn" onClick={turnOn} disabled={busy}>{busy ? "Turning on…" : "Turn on notifications"}</button></>}
      {state === "on" && <><p>Notifications are on for this {ios() ? "phone" : "device"}. You&apos;ll hear when someone shares something (not when you do).</p><button className="link-btn" onClick={turnOff} disabled={busy}>Turn them off</button></>}
      {state === "blocked" && <p>Notifications are blocked for this app. To turn them on, open your phone&apos;s Settings, find The Toronto Family (or your browser) under Notifications, and allow them.</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

/** A one-time offer on the tree, for people who've saved the app to their Home Screen. */
export function NotifyPrompt() {
  const { me } = useMe();
  const { state, busy, error, turnOn } = useNotify();
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { setShow(!localStorage.getItem(SEEN) && standalone()); } catch { /* ignore */ }
  }, []);
  if (!show || !me || state !== "off") return null;
  const dismiss = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* ignore */ } setShow(false); };
  return (
    <div className="welcome notify-prompt" role="region" aria-label="Notifications">
      <p><strong>Want to know when the family shares something?</strong> Get a notification when someone adds a memory, a photo or new details.</p>
      <span className="row"><button className="btn" onClick={turnOn} disabled={busy}>{busy ? "Turning on…" : "Turn on notifications"}</button><button className="link-btn" onClick={dismiss}>Not now</button></span>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
