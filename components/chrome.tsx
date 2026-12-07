"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { Logo } from "@/components/icons";
import { usePrefs } from "@/components/prefs";
import { cx } from "@/components/ui";

export function SiteHeader() {
  const { t, prefs, setPrefs } = usePrefs();
  const path = usePathname();
  const inCall = path.startsWith("/call/") || path.startsWith("/rescue/");
  const links = [
    { href: "/drills", label: t("nav.drills") },
    { href: "/family", label: t("nav.family") },
    { href: "/progress", label: t("nav.progress") },
  ];
  return (
    <header className={cx("no-print border-b border-line/80 bg-paper/90 backdrop-blur", inCall && "hidden sm:block")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2.5 rounded-lg font-extrabold tracking-tight" aria-label="HangUp! home">
          <Logo />
          <span className="text-[19px]">HangUp!</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path.startsWith(l.href) ? "page" : undefined}
              className={cx(
                "rounded-lg px-3 py-2 text-[15px] font-medium text-ink-2 hover:bg-ink/5",
                path.startsWith(l.href) && "bg-ink/5 text-ink",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setPrefs({ lang: prefs.lang === "en-IN" ? "hi-IN" : "en-IN" })}
          className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-[15px] font-semibold hover:border-ink-2/40"
          aria-label={prefs.lang === "en-IN" ? "Switch to Hindi" : "Switch to English"}
        >
          <Languages className="size-4" aria-hidden />
          <span lang={prefs.lang === "en-IN" ? "hi-IN" : "en-IN"}>{t("lang.toggle")}</span>
        </button>
      </div>
      <nav aria-label="Main mobile" className="flex gap-1 overflow-x-auto px-3 pb-2 sm:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={path.startsWith(l.href) ? "page" : undefined}
            className={cx("rounded-lg px-3 py-2 text-[15px] font-medium text-ink-2", path.startsWith(l.href) && "bg-ink/5 text-ink")}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const { t } = usePrefs();
  const path = usePathname();
  if (path.startsWith("/call/") || path.startsWith("/rescue/")) return null;
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-[1fr_auto] sm:px-6">
        <div className="max-w-[60ch]">
          <p className="font-bold">{t("footer.tag")}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{t("footer.notEmergency")}</p>
        </div>
        <nav aria-label="About" className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium text-ink-2 sm:flex-col sm:text-right">
          <Link href="/about" className="hover:underline">{t("nav.about")}</Link>
          <Link href="/privacy" className="hover:underline">Privacy</Link>
          <Link href="/limits" className="hover:underline">Honest limits</Link>
          <Link href="/credits" className="hover:underline">Credits</Link>
        </nav>
      </div>
    </footer>
  );
}
