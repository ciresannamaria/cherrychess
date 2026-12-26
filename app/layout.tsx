import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CherryChess — just us two",
  description: "A cozy private chess corner for Anna and Kevin.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
