"use client";

/**
 * Reset password: opened from the emailed link. The one-time code is
 * read from the URL fragment (#token=…), which browsers never send to
 * a server, then removed from the address bar.
 */
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { TextField } from "@/components/ui/Form";
import { resetPassword } from "@/lib/api-client/auth";
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";

export default function ResetPasswordPage() {
  const { t, lang } = useI18n();
  const R = t.reset;
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const value = hash.get("token") ?? new URLSearchParams(window.location.search).get("token");
    setToken(value && value.length > 10 ? value : null);
    if (value) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = repeat.length > 0 && repeat !== password;
  const ready = password.length >= 8 && password === repeat;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!token || !ready) return;
    setError(null);
    setBusy(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      setPassword("");
      setRepeat("");
    } catch (err) {
      setError(apiErrorText(err, lang, t.common.serverDown));
    } finally {
      setBusy(false);
    }
  }

  if (token === undefined) {
    return (
      <main className="max-w-md mx-auto px-6 py-24">
        <p className="text-small text-ink-soft">{t.common.loading}</p>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto px-6 py-24">
      <Link href="/login" className="lh-back">
        <ArrowLeft size={16} aria-hidden="true" /> {R.backToSignIn}
      </Link>

      {done ? (
        <div role="status">
          <span className="reset-icon" aria-hidden="true">
            <ShieldCheck size={30} />
          </span>
          <h1 className="text-h1 mb-4">{R.doneTitle}</h1>
          <p className="text-body text-ink-soft mb-8">{R.doneText}</p>
          <Link href="/login" className="btn btn-primary btn-lg">
            {R.signIn}
          </Link>
        </div>
      ) : token === null ? (
        <div>
          <h1 className="text-h1 mb-4">{R.resetTitle}</h1>
          <p className="account-status account-status-error mb-6" role="alert">
            {R.noToken}
          </p>
          <Link href="/forgot-password" className="btn btn-primary">
            {R.askNew}
          </Link>
        </div>
      ) : (
        <>
          <span className="reset-icon" aria-hidden="true">
            <KeyRound size={30} />
          </span>
          <h1 className="text-h1 mb-4">{R.resetTitle}</h1>
          <p className="text-body text-ink-soft mb-8">{R.resetLead}</p>
          <form onSubmit={submit} noValidate>
            <TextField
              label={R.newPassword}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={tooShort ? t.account.tooShort : undefined}
            />
            <TextField
              label={R.repeat}
              type="password"
              autoComplete="new-password"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              error={mismatch ? t.account.mismatch : undefined}
            />
            {error ? (
              <div className="mb-4">
                <p className="account-status account-status-error" role="alert">
                  {error}
                </p>
                <Link href="/forgot-password" className="text-small underline underline-offset-2">
                  {R.askNew}
                </Link>
              </div>
            ) : null}
            <button type="submit" className="btn btn-primary btn-lg" disabled={!ready || busy}>
              {busy ? R.saving : R.save}
            </button>
          </form>
        </>
      )}
    </main>
  );
}
