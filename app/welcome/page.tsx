import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Star } from "@/components/Star";
import { FAMILY_COOKIE, familyToken, normalizeCode } from "@/lib/familyCode";
import { signIn } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function enter(form: FormData) {
  "use server";
  const next = String(form.get("next") ?? "/");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const code = String(form.get("code") ?? "");
  const ok = normalizeCode(code) === normalizeCode(process.env.FAMILY_CODE ?? "") && Boolean(process.env.FAMILY_CODE);
  // Collin's own password works here too: it lets him in, signs him in as the admin and as himself.
  const admin = !ok && (await signIn(code));
  if (admin) {
    (await cookies()).set(FAMILY_COOKIE, await familyToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
    redirect(`/review?hi=1&next=${encodeURIComponent(safeNext)}`);
  }
  if (!ok) redirect(`/welcome?wrong=1${safeNext !== "/" ? `&next=${encodeURIComponent(safeNext)}` : ""}`);
  (await cookies()).set(FAMILY_COOKIE, await familyToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  redirect(safeNext);
}

export default async function Welcome({ searchParams }: { searchParams: Promise<{ next?: string; wrong?: string }> }) {
  const { next, wrong } = await searchParams;
  return (
    <div className="gate">
      <Star size={96} />
      <h1>The Toronto Family</h1>
      <p className="lede">Raymond and Rose Marie Toronto&apos;s family tree, stories and memories.</p>
      <p className="gift">A gift for the family, Christmas 2026</p>
      <form action={enter} className="gate-form">
        <input type="hidden" name="next" value={next ?? "/"} />
        <label className="lab">Family code<input className="field" name="code" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoFocus /></label>
        {wrong && <p className="error">That isn&apos;t the family code. Check the text it came in, or ask Collin.</p>}
        <button className="btn big" type="submit">Come in</button>
      </form>
      <p className="muted small">You&apos;ll only need to enter it once on this phone or computer.</p>
    </div>
  );
}
