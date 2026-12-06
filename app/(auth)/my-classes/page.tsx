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
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";
import { AUTH_CHANGED_EVENT, readSession, type AuthSession } from "@/lib/authSession";
import { getMyClasses, joinClass, leaveClass, type StudentClass } from "@/lib/api-client/classes";
import { syncNow } from "@/services/syncService";
import { hrefForAssignment, levelShortLabel } from "@/services/assignmentTargets";
import { formatDay } from "@/lib/formatDate";

function isOverdue(dueDate: string | null, completed: boolean) {
  if (!dueDate || completed) return false;
  return dueDate < new Date().toISOString().slice(0, 10);
}

export default function MyClassesPage() {
  const { t, lang } = useI18n();
  const M = t.myClasses;
  const T = t.teacher;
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
      setError(apiErrorText(e, lang, t.common.serverDown));
    }
  }, [lang, t.common.serverDown]);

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
      setNotice(M.joined(joined.name, joined.teacherName));
      setCode("");
      await load();
    } catch (err) {
      setError(apiErrorText(err, lang, t.common.serverDown, undefined));
    } finally {
      setBusy(false);
    }
  }

  if (session === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-16">
        <p className="text-small text-ink-soft">{t.common.loading}</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="max-w-xl mx-auto px-6 py-24">
        <p className="text-caption mb-3">{M.eyebrow}</p>
        <h1 className="text-h1 mb-4">{M.outTitle}</h1>
        <p className="text-body text-ink-soft mb-8">{M.outText}</p>
        <Link href="/login">
          <Button variant="primary" size="lg">{t.auth.signIn}</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <p className="text-caption mb-3">{M.eyebrow}</p>
      <h1 className="text-h1 mb-8">{M.title}</h1>

      <Card className="mb-10">
        <form onSubmit={handleJoin} className="flex flex-wrap items-end gap-4">
          <div style={{ flex: "1 1 220px" }}>
            <TextField
              label={M.code}
              placeholder={M.codeEg}
              value={code}
              maxLength={12}
              autoCapitalize="characters"
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}
            />
          </div>
          <div className="mb-4">
            <Button type="submit" variant="primary" disabled={busy || code.trim().length < 4}>
              {busy ? M.joining : M.join}
            </Button>
          </div>
        </form>
        <p className="text-caption">
          {M.shareNote}
        </p>
        {error && (
          <p className="text-small mt-3" role="alert" style={{ color: "var(--color-brick)" }}>{error}</p>
        )}
        {notice && <p className="text-small mt-3" role="status">{notice}</p>}
      </Card>

      {classes === null && !error && <p className="text-small text-ink-soft">{M.loading}</p>}
      {classes?.length === 0 && <p className="text-body text-ink-soft">{M.none}</p>}

      {classes?.map((c) => {
        const done = c.assignments.filter((a) => a.completed).length;
        return (
          <section key={c.id} className="mb-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
              <h2 className="text-h2">{c.name}</h2>
              <p className="text-small text-ink-soft">
                {M.teacher(c.teacherName, done, c.assignments.length)}
              </p>
            </div>
            {c.assignments.length === 0 ? (
              <Card>
                <p className="text-body text-ink-soft">{M.noWork}</p>
              </Card>
            ) : (
              <div className="grid gap-3">
                {c.assignments.map((a) => (
                  <Card key={a.id}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="card-eyebrow mb-1">
                          {levelShortLabel(a.levelSlug)} · {T.types[a.targetType]}
                          {a.dueDate ? ` · ${t.common.due(formatDay(a.dueDate, lang))}` : ""}
                        </p>
                        <p className="text-body">
                          {a.completed ? "✅ " : ""}
                          {a.targetType === "lesson" ? <span lang="en">{a.title}</span> : `${levelShortLabel(a.levelSlug)} ${T.types[a.targetType]}`}
                          {isOverdue(a.dueDate, a.completed) && (
                            <span className="text-caption" style={{ color: "var(--color-brick)" }}> · {M.overdue}</span>
                          )}
                        </p>
                      </div>
                      <Link href={hrefForAssignment(a)}>
                        <Button variant={a.completed ? "secondary" : "primary"} size="sm">
                          {a.completed ? M.review : M.start}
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
                if (!window.confirm(M.leaveConfirm(c.name, c.teacherName))) return;
                await leaveClass(c.id).catch(() => undefined);
                await load();
              }}
            >
              {M.leave}
            </button>
          </section>
        );
      })}
    </main>
  );
}
