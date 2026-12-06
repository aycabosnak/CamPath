import "./globals.css";
import { SyncAgent } from "@/components/auth/SyncAgent";
import { I18nProvider } from "@/lib/i18n/client";
import { getLang } from "@/lib/i18n/server";
import { Figtree, IBM_Plex_Mono } from "next/font/google";

// One geometric sans for headings and text: bold, rounded and friendly.
const displayFont = Figtree({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
  display: "swap",
});

const bodyFont = displayFont;

const dataFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

/**
 * Root layout — shared by every route group.
 *
 * The disclaimer that used to live directly here now lives inside
 * components/nav/Footer.tsx instead (see that file for why) — the
 * new rich Footer is mounted in the (public), (auth) and (teacher)
 * layouts, not here, so it stays out of (internal), matching how
 * Navbar is scoped. <SyncAgent /> (account sync) is mounted here
 * because it must run on every page.
 */
export const metadata = {
  title: "CamPath",
  description: "Learn English step by step, from A1 to C1. Free lessons, practice and tests.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  return (
    <html lang={lang}>
      <body className={`${displayFont.variable} ${bodyFont.variable} ${dataFont.variable}`}>
        <I18nProvider initialLang={lang}>
          <SyncAgent />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
