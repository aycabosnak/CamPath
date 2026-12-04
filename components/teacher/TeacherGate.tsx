"use client";

/**
 * components/teacher/TeacherGate.tsx
 *
 * Renders teacher pages only for a signed-in teacher. This is a UX gate
 * (what to show), not a security boundary — the API rejects non-teachers
 * and other teachers' classes on every request.
 */
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { AUTH_CHANGED_EVENT, readSession, type AuthSession } from "@/lib/authSession";

export function TeacherGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined);

  useEffect(() => {
    const update = () => setSession(readSession());
    update();
    window.addEventListener(AUTH_CHANGED_EVENT, update);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, update);
  }, []);

  if (session === undefined) {
    return (
      <main className="max-w-5xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">Loading…</p>
      </main>
    );
  }

  if (!session || session.user.role !== "teacher") {
    return (
      <main className="max-w-xl mx-auto px-6 py-24">
        <p className="text-caption mb-3">Teacher area</p>
        <h1 className="text-h1 mb-4">For teacher accounts.</h1>
        <p className="text-body text-ink-soft mb-8">
          {session
            ? "You're signed in with a student account. Teachers create classes, share a join code with their students and follow their progress here."
            : "Sign in with a teacher account to create classes, share a join code with your students and follow their progress."}
        </p>
        <Link href="/login">
          <Button variant="primary" size="lg">{session ? "Account" : "Sign in or create a teacher account"}</Button>
        </Link>
      </main>
    );
  }

  return <>{children}</>;
}

/** Colour band for a 0–100 mastery value, shared by the heatmap and lists. */
export function masteryTone(value: number | undefined): { background: string; color: string } {
  if (value === undefined) return { background: "transparent", color: "var(--color-ink-soft)" };
  if (value >= 70) return { background: "var(--color-pine-soft)", color: "var(--color-pine)" };
  if (value >= 40) return { background: "var(--color-gold-soft)", color: "var(--color-ink)" };
  return { background: "var(--color-brick-soft)", color: "var(--color-brick)" };
}
