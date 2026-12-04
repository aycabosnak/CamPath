"use client";

/**
 * My Classes (student)
 *
 * Join a teacher's class with its code, see assignments and whether
 * they're done, leave a class. Before loading, local progress is synced
 * so work finished a moment ago already counts as completed.
 */
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Form";
import { ApiError } from "@/lib/api-client";
import { AUTH_CHANGED_EVENT, readSession, type AuthSession } from "@/lib/authSession";
import { getMyClasses, joinClass, leaveClass, type StudentClass } from "@/lib/api-client/classes";
import { syncNow } from "@/services/syncService";
import { TARGET_TYPE_LABEL, hrefForAssignment, levelShortLabel } from "@/services/assignmentTargets";
import { formatDay } from "@/lib/formatDate";

function isOverdue(dueDate: string | null, completed: boolean) {
  if (!dueDate || completed) return false;
  return dueDate < new Date().toISOString().slice(0, 10);
}

export default function MyClassesPage() {
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined);
  const [classes, setClasses] = useState<StudentClass[] | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    await syncNow(); // so just-finished work counts
    try {
      setClasses(await getMyClasses());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "CamPath's server can't be reached right now.");
    }
  }, []);

  useEffect(() => {
    const update = () => setSession(readSession());
    update();
    window.addEventListener(AUTH_CHANGED_EVENT, update);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, update);
  }, []);

  useEffect(() => {
    if (session) void load();
  }, [session, load]);

  async function handleJoin(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const joined = await joinClass(code.trim());
      setNotice(`You joined “${joined.name}”. ${joined.teacherName} can now see your CamPath progress.`);
      setCode("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't join. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (session === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">Loading…</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="max-w-xl mx-auto px-6 py-24">
        <p className="text-caption mb-3">My Classes</p>
        <h1 className="text-h1 mb-4">Join your teacher&apos;s class.</h1>
        <p className="text-body text-ink-soft mb-8">
          Sign in to enter your class code. Your teacher will then see your assignments and progress.
        </p>
        <Link href="/login">
          <Button variant="primary" size="lg">Sign in</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <p className="text-caption mb-3">My Classes</p>
      <h1 className="text-h1 mb-8">Your classes &amp; assignments</h1>

      <Card className="mb-10">
        <form onSubmit={handleJoin} className="flex flex-wrap items-end gap-4">
          <div style={{ flex: "1 1 220px" }}>
            <TextField
              label="Class code"
              placeholder="e.g. K7Q2MX"
              value={code}
              maxLength={12}
              autoCapitalize="characters"
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}
            />
          </div>
          <div className="mb-4">
            <Button type="submit" variant="primary" disabled={busy || code.trim().length < 4}>
              {busy ? "Joining…" : "Join class"}
            </Button>
          </div>
        </form>
        <p className="text-caption">
          Joining a class shares your CamPath progress (lessons, test scores, skill mastery) with that class&apos;s
          teacher. You can leave at any time.
        </p>
        {error && (
          <p className="text-small mt-3" role="alert" style={{ color: "var(--color-brick)" }}>{error}</p>
        )}
        {notice && <p className="text-small mt-3" role="status">{notice}</p>}
      </Card>

      {classes === null && !error && <p className="text-small text-ink-soft">Loading your classes…</p>}
      {classes?.length === 0 && <p className="text-body text-ink-soft">You haven&apos;t joined a class yet.</p>}

      {classes?.map((c) => {
        const done = c.assignments.filter((a) => a.completed).length;
        return (
          <section key={c.id} className="mb-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
              <h2 className="text-h2">{c.name}</h2>
              <p className="text-small text-ink-soft">
                Teacher: {c.teacherName} · {done}/{c.assignments.length} done
              </p>
            </div>
            {c.assignments.length === 0 ? (
              <Card>
                <p className="text-body text-ink-soft">No assignments yet.</p>
              </Card>
            ) : (
              <div className="grid gap-3">
                {c.assignments.map((a) => (
                  <Card key={a.id}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="card-eyebrow mb-1">
                          {levelShortLabel(a.levelSlug)} · {TARGET_TYPE_LABEL[a.targetType]}
                          {a.dueDate ? ` · Due ${formatDay(a.dueDate)}` : ""}
                        </p>
                        <p className="text-body">
                          {a.completed ? "✅ " : ""}
                          {a.title}
                          {isOverdue(a.dueDate, a.completed) && (
                            <span className="text-caption" style={{ color: "var(--color-brick)" }}> · Overdue</span>
                          )}
                        </p>
                      </div>
                      <Link href={hrefForAssignment(a)}>
                        <Button variant={a.completed ? "secondary" : "primary"} size="sm">
                          {a.completed ? "Review" : "Start"}
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            <button
              type="button"
              className="text-caption underline mt-3"
              onClick={async () => {
                if (!window.confirm(`Leave “${c.name}”? ${c.teacherName} will no longer see your progress.`)) return;
                await leaveClass(c.id).catch(() => undefined);
                await load();
              }}
            >
              Leave class
            </button>
          </section>
        );
      })}
    </main>
  );
}
