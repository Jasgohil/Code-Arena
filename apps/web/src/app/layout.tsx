import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/nav/top-nav";

export const metadata: Metadata = {
  title: "CodeArena - Real-Time AI Hackathon Tournaments",
  description: "Compete in real-time coding tournaments with AI-powered judging."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-[var(--font-space-grotesk)]">
        <TopNav />
        {children}
      </body>
    </html>
  );
}
