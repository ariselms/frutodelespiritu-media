import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Audio & Video Bible Learning Platform | Fruto del Espíritu Visual",
  description:
    "Explore synchronized Audio Bibles, 4-Gospel LUMO Films, and verse-aligned follow-along transcripts across 10 languages.",
};

export interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
