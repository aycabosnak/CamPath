"use client";

/**
 * Teacher — My Classes
 * Lists the teacher's classes with their join codes, and creates new ones.
 */
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Form";
import { TeacherGate } from "@/components/teacher/TeacherGate";
import { createClass, getMyClasses, type ClassSummary } from "@/lib/api-client/teacher";
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";

function ClassesView() {
  const { t, lang } = useI18n();
  const T = t.teacher;
  const [classes, setClasses] = useState<ClassSummary[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMyClasses()
      .then(setClasses)
      .catch((e) => setError(apiErrorText(e, lang, t.common.serverDown)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const created = await createClass(name.trim());
      setClasses((prev) => [created, ...(prev ?? [])]);
      setName("");
    } catch (err) {
      setError(apiErrorText(err, lang, t.common.serverDown));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-6 py-16">
      <p className="text-caption mb-3">{T.area}</p>
      <h1 className="text-h1 mb-3">{T.classesTitle}</h1>
      <p className="text-body text-ink-soft mb-10">{T.classesLead}</p>

      <Card className="mb-10">
        <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-4">
          <div style={{ flex: "1 1 260px" }}>
            <TextField
              label={T.newClass}
              placeholder={T.newClassEg}
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <Button type="submit" variant="primary" disabled={busy || !name.trim()}>
              {busy ? T.creating : T.create}
            </Button>
          </div>
        </form>
        {error && (
          <p className="text-small" role="alert" style={{ color: "var(--color-brick)" }}>
            {error}
          </p>
        )}
      </Card>

      {classes === null && !error && <p className="text-small text-ink-soft">{T.loadingClasses}</p>}
      {classes?.length === 0 && (
        <p className="text-body text-ink-soft">{T.noClasses}</p>
      )}

      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
        {classes?.map((c) => (
          <Link key={c.id} href={`/teacher/classes/${c.id}`} className="card block" style={{ textDecoration: "none" }}>
              <p className="text-h3 mb-2">{c.name}</p>
              <p className="text-small text-ink-soft mb-4">
                {T.counts(c.studentCount, c.assignmentCount)}
              </p>
              <p className="card-eyebrow mb-1">{T.joinCode}</p>
              <p className="text-h3" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>
                {c.inviteCode}
              </p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <TeacherGate>
      <ClassesView />
    </TeacherGate>
  );
}
