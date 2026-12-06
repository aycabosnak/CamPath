"use client";

/** Primary learner navigation. Placement remains a prominent action,
 * while Learn / Tests / Practice describe distinct product jobs. */
import Link from "next/link";
import { useI18n } from "@/lib/i18n/client";
import { LanguageSwitch } from "./LanguageSwitch";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/components/lib/cn";
import { readSession, AUTH_CHANGED_EVENT, type AuthSession } from "@/lib/authSession";

/** Signed-in session, read after mount (localStorage isn't available
 *  during server render) and kept current across tabs and sign-outs. */
function useSession(): AuthSession | null {
  const [session, setSession] = useState<AuthSession | null>(null);
  useEffect(() => {
    const update = () => setSession(readSession());
    update();
    window.addEventListener(AUTH_CHANGED_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return session;
}

// One entry for studying: every level page holds its lessons, practice
// and tests. Labels come from the dictionary (Turkish by default).
type NavKey = "home" | "levels" | "exams" | "journey";
const NAV_LINKS: { key: NavKey; href: string; match: (path: string) => boolean }[] = [
  { key: "home", href: "/", match: (path) => path === "/" },
  {
    key: "levels",
    href: "/learn",
    match: (path) => path.startsWith("/learn") || path.startsWith("/tests") || path.startsWith("/practice"),
  },
  { key: "exams", href: "/exams", match: (path) => path.startsWith("/exams") },
  { key: "journey", href: "/my-journey", match: (path) => path.startsWith("/my-journey") },
];

export function Navbar() {
  const pathname = usePathname();
  const session = useSession();
  // Signed-in extras: students get their classes, teachers their area.
  const { t } = useI18n();
  const roleLinks = session
    ? session.user.role === "teacher"
      ? [{ label: t.nav.teacher, href: "/teacher/classes", match: (p: string) => p.startsWith("/teacher") }]
      : [{ label: t.nav.classes, href: "/my-classes", match: (p: string) => p.startsWith("/my-classes") }]
    : [];
  const links = [...NAV_LINKS.map((l) => ({ ...l, label: t.nav[l.key] })), ...roleLinks];

  return (
    <nav
      aria-label="Main"
      className="site-nav"
    >
      <div className="site-nav-inner">
        <Link href="/" className="site-brand" aria-label="CamPath home">
          CamPath
        </Link>

        <ul className="site-nav-links">
          {links.map((link) => {
            const active = link.match(pathname);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "site-nav-link text-small",
                    active ? "text-ink font-semibold" : "text-ink-soft"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <Link
          href="/level-test"
          className={cn(
            "btn btn-sm",
            pathname.startsWith("/level-test") ? "btn-secondary" : "btn-primary"
          )}
          aria-current={pathname.startsWith("/level-test") ? "page" : undefined}
        >
          {t.nav.placement}
        </Link>
        <Link
          href={session ? "/account" : "/login"}
          className="btn btn-sm btn-secondary"
          aria-current={pathname.startsWith(session ? "/account" : "/login") ? "page" : undefined}
          aria-label={session ? t.nav.account(session.user.displayName) : undefined}
        >
          {session ? session.user.displayName : t.nav.signIn}
        </Link>
        <LanguageSwitch />
      </div>
    </nav>
  );
}
