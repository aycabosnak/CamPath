"use client";

/**
 * app/(public)/login/page.tsx
 *
 * Sign in / create account — and, when already signed in, the account
 * card (sync status, sign out). Accounts stay optional: the copy says
 * plainly that everything works without one, and that signing in
 * *adds* this device's progress to the account rather than replacing it.
 */
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Form";
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";
import { AUTH_CHANGED_EVENT, readSession, type AuthSession } from "@/lib/authSession";
import { signIn, signOut, signUp } from "@/services/authService";
import { getLastSyncedAt, syncNow, PROGRESS_SYNCED_EVENT } from "@/services/syncService";
import { formatDate } from "@/lib/formatDate";

type Mode = "signIn" | "signUp";

export default function LoginPage() {
  const router = useRouter();
  const { t, lang } = useI18n();
  const A = t.auth;
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined);
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      setSession(readSession());
      setLastSynced(getLastSyncedAt());
    };
    update();
    window.addEventListener(AUTH_CHANGED_EVENT, update);
    window.addEventListener(PROGRESS_SYNCED_EVENT, update);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, update);
      window.removeEventListener(PROGRESS_SYNCED_EVENT, update);
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const outcome =
        mode === "signIn"
          ? await signIn(email.trim(), password)
          : await signUp(email.trim(), password, displayName.trim(), role);
      if (outcome.status === "failed") {
        // Signed in, but the first sync didn't go through — say so honestly.
        setSyncNote(A.syncFailed(outcome.message));
        return;
      }
      router.push(readSession()?.user.role === "teacher" ? "/teacher/classes" : "/my-journey");
    } catch (err) {
      setError(apiErrorText(err, lang, t.common.serverDown));
    } finally {
      setBusy(false);
      setPassword("");
    }
  }

  async function handleSyncNow() {
    setSyncNote(null);
    setBusy(true);
    const outcome = await syncNow();
    setBusy(false);
    setSyncNote(
      outcome.status === "synced"
        ? outcome.changedLocally
          ? A.synced
          : A.upToDate
        : outcome.status === "failed"
          ? A.syncError(outcome.message)
          : null
    );
  }

  if (session === undefined) {
    return (
      <main className="max-w-md mx-auto px-6 py-24">
        <p className="text-small text-ink-soft">{t.common.loading}</p>
      </main>
    );
  }

  // ------------------------------------------------------ signed in
  if (session) {
    return (
      <main className="max-w-md mx-auto px-6 py-24">
        <p className="text-caption mb-3">{t.account.title}</p>
        <h1 className="text-h1 mb-6">{A.hi(session.user.displayName)}</h1>
        <Card className="mb-6">
          <p className="card-eyebrow mb-1">{A.signedInAs}</p>
          <p className="text-body mb-4">
            {session.user.email} · {session.user.role === "teacher" ? t.common.teacher : t.common.student}
          </p>
          <p className="card-eyebrow mb-1">{A.sync}</p>
          <p className="text-body">
            {lastSynced ? A.lastSynced(formatDate(lastSynced, lang)) : A.notSynced}
          </p>
        </Card>
        {syncNote && (
          <Card className="mb-6">
            <p className="text-body" role="status">{syncNote}</p>
          </Card>
        )}
        <div className="flex flex-wrap gap-3">
          {session.user.role === "teacher" ? (
            <Link href="/teacher/classes">
              <Button variant="primary" size="lg">{A.toClasses}</Button>
            </Link>
          ) : (
            <Link href="/my-journey">
              <Button variant="primary" size="lg">{A.toJourney}</Button>
            </Link>
          )}
          <Button variant="secondary" size="lg" onClick={handleSyncNow} disabled={busy}>
            {busy ? A.syncing : A.syncNow}
          </Button>
          <Link href="/account">
            <Button variant="tertiary" size="lg">{A.settings}</Button>
          </Link>
          <Button variant="tertiary" size="lg" onClick={() => signOut()}>
            {A.signOut}
          </Button>
        </div>
        <p className="text-small text-ink-soft mt-6">
          {A.signOutNote}
        </p>
      </main>
    );
  }

  // ----------------------------------------------------- signed out
  return (
    <main className="max-w-md mx-auto px-6 py-24">
      <p className="text-caption mb-3">{mode === "signIn" ? A.signIn : A.signUp}</p>
      <h1 className="text-h1 mb-4">{mode === "signIn" ? A.welcomeBack : A.saveProgress}</h1>
      <p className="text-body text-ink-soft mb-8">
        {A.lead}
      </p>

      <div className="flex gap-2 mb-6" role="tablist" aria-label={A.tabsAria}>
        {(["signIn", "signUp"] as const).map((m) => (
          <Button
            key={m}
            role="tab"
            aria-selected={mode === m}
            variant={mode === m ? "primary" : "secondary"}
            size="sm"
            onClick={() => {
              setMode(m);
              setError(null);
            }}
          >
            {m === "signIn" ? A.signIn : A.signUp}
          </Button>
        ))}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {mode === "signUp" && (
          <fieldset className="mb-4" style={{ border: 0, padding: 0, margin: "0 0 16px" }}>
            <legend className="field-label mb-2">{A.iAm}</legend>
            <div className="flex gap-6">
              {(["student", "teacher"] as const).map((r) => (
                <label key={r} className="text-body flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
                  {r === "student" ? t.common.student : t.common.teacher}
                </label>
              ))}
            </div>
            {role === "teacher" && (
              <p className="text-caption mt-2">
                {A.teacherNote}
              </p>
            )}
          </fieldset>
        )}
        {mode === "signUp" && (
          <TextField
            label={A.name}
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={60}
            required
          />
        )}
        <TextField
          label={A.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label={A.password}
          type="password"
          autoComplete={mode === "signIn" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={mode === "signUp" ? 8 : undefined}
          required
        />
        {mode === "signUp" && <p className="text-caption mb-4">{A.min8}</p>}
        {mode === "signIn" && (
          <p className="text-small mb-4 -mt-2">
            <Link href="/forgot-password" className="underline underline-offset-2">
              {t.reset.forgotLink}
            </Link>
          </p>
        )}

        {error && (
          <Card className="mb-4">
            <p className="text-body" role="alert">{error}</p>
          </Card>
        )}
        {syncNote && (
          <Card className="mb-4">
            <p className="text-body" role="status">{syncNote}</p>
          </Card>
        )}

        <Button type="submit" variant="primary" size="lg" disabled={busy}>
          {busy ? A.wait : mode === "signIn" ? A.signIn : A.signUp}
        </Button>
      </form>
    </main>
  );
}
