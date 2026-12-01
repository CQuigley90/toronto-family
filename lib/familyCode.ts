/* The family code: one word that lets someone into the app, remembered on their device for a year. */

export const FAMILY_COOKIE = "tf_family";
export const normalizeCode = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The cookie value for the current code (changes when the code changes, which signs everyone out). */
export async function familyToken(): Promise<string> {
  const code = normalizeCode(process.env.FAMILY_CODE ?? "");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${process.env.SESSION_SECRET ?? ""}:family`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(code));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}
export const codeRequired = () => Boolean(process.env.FAMILY_CODE && process.env.SESSION_SECRET);
