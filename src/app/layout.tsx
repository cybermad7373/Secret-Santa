import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { PointerFx } from "@/components/fx/pointer-fx";
import { ScrollReveal } from "@/components/fx/scroll-reveal";
import { Snowfall } from "@/components/fx/snowfall";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
});

export const metadata: Metadata = {
  title: "Secret Santa",
  description: "Run an office Secret Santa without anyone, even the organizer, seeing who gives to whom.",
};

export const viewport: Viewport = {
  themeColor: "#090b14",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col">
        <Snowfall />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
        >
          Skip to content
        </a>
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
        <PointerFx />
        <ScrollReveal />
      </body>
    </html>
  );
}
