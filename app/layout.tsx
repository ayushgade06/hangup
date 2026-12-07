import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { PrefsProvider } from "@/components/prefs";
import { SiteHeader, SiteFooter } from "@/components/chrome";

const noto = Noto_Sans({ variable: "--font-noto", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const notoDeva = Noto_Sans_Devanagari({ variable: "--font-noto-deva", subsets: ["devanagari"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "HangUp! — the fire drill for scam calls", template: "%s · HangUp!" },
  description:
    "We built a scammer. On purpose. Take a two-minute practice call with an AI scammer, see each manipulation trick named live, and practise the reflex that saves money: hanging up.",
  openGraph: {
    title: "HangUp! — We built a scammer. On purpose.",
    description: "A fire drill for scam calls. Practise hanging up on an AI scammer.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#fafaf7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${noto.variable} ${notoDeva.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <PrefsProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </PrefsProvider>
      </body>
    </html>
  );
}
