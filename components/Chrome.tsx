"use client";
import { usePathname } from "next/navigation";

/** Hides the menus on the welcome (family code) page. */
export function Chrome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/welcome" ? null : <>{children}</>;
}
