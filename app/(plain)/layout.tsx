import type { Viewport } from "next";
import { PlainShell } from "@/components/plain/PlainShell";

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function PlainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <PlainShell>{children}</PlainShell>;
}
