import type { Metadata } from "next";
import { Oxanium, Press_Start_2P } from "next/font/google";
import { WorkoutLoadoutProvider } from "@/components/workout-loadout-provider";
import "./globals.css";

const oxanium = Oxanium({
  variable: "--font-oxanium",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Gymverse",
    template: "%s | Gymverse",
  },
  description:
    "A retro-futuristic workout app powered by the free Yuhonas exercise library.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${oxanium.variable} ${pressStart.variable}`}>
      <body className="min-h-screen bg-[var(--hud-bg)] text-[var(--ink)] antialiased">
        <WorkoutLoadoutProvider>{children}</WorkoutLoadoutProvider>
      </body>
    </html>
  );
}
