import type { Metadata } from "next";
import { WhoPicker } from "@/components/Who";
import { identities } from "@/lib/data";

export const metadata: Metadata = { title: "Who are you?" };

export default function MePage() {
  return (
    <div className="wrap narrow">
      <h1 className="page-title">Who are you?</h1>
      <p className="lede">Pick yourself, so anything you share is credited to you. This is remembered on this phone or computer only.</p>
      <WhoPicker options={identities} goBack />
    </div>
  );
}
