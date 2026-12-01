import type { Metadata } from "next";
import { WhoPicker } from "@/components/Who";
import { identities } from "@/lib/data";
import { NotifySetting } from "@/components/Notify";

export const metadata: Metadata = { title: "Who are you?" };

export default function MePage() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Who are you?</h1>
      <p className="lede">Pick yourself so the tree can show how you&apos;re related to everyone, and anything you share is credited to you. You&apos;ll only do this once on this phone or computer.</p>
      <WhoPicker options={identities} goBack />
      <NotifySetting />
    </div>
  );
}
