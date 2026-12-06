"use client";

/** Primary learner navigation. Placement remains a prominent action,
 * while Learn / Tests / Practice describe distinct product jobs. */
import Link from "next/link";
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

const NAV_LINKS = [
  { label: "Home", href: "/", match: (path: string) => path === "/" },
  {
    label: "Learn",
    href: "/learn",
    match: (path: string) =>
      path.startsWith("/learn") ||
      (path.startsWith("/tests/") &&
        (path.includes("/lessons/") || path.split("/").filter(Boolean).length === 2)),
  },
  {
    label: "Tests",
    href: "/tests",
    match: (path: string) =>
      path === "/tests" ||
      (path.startsWith("/tests/") &&
        !path.includes("/lessons/") &&
        path.split("/").filter(Boolean).length >= 3),
  },
  { label: "Practice", href: "/practice", match: (path: string) => path.startsWith("/practice") },
  { label: "My Journey", href: "/my-journey", match: (path: string) => path.startsWith("/my-journey") },
];

export function Navbar() {
  const pathname = usePathname();
  const session = useSession();
  // Signed-in extras: students get their classes, teachers their area.
  const roleLinks = session
    ? session.user.role === "teacher"
      ? [{ label: "Teacher", href: "/teacher/classes", match: (p: string) => p.startsWith("/teacher") }]
      : [{ label: "My Classes", href: "/my-classes", match: (p: string) => p.startsWith("/my-classes") }]
    : [];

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
          {[...NAV_LINKS, ...roleLinks].map((link) => {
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
          Placement Test
        </Link>
        <Link
          href={session ? "/account" : "/login"}
          className="btn btn-sm btn-secondary"
          aria-current={pathname.startsWith(session ? "/account" : "/login") ? "page" : undefined}
          aria-label={session ? `Account: ${session.user.displayName}` : undefined}
        >
          {session ? session.user.displayName : "Sign in"}
        </Link>
      </div>
    </nav>
  );
}
