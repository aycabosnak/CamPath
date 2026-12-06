"use client";

/**
 * Forgot password: ask for a one-time reset link by email. The answer
 * is the same whether or not the address has an account, matching the
 * API, so nobody can use this page to find out who is registered.
 */
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { TextField } from "@/components/ui/Form";
import { forgotPassword } from "@/lib/api-client/auth";
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";

export default function ForgotPasswordPage() {
  const { t, lang } = useI18n();
  const R = t.reset;
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await forgotPassword(email.trim(), lang);
      setSentTo(email.trim());
    } catch (err) {
      setError(apiErrorText(err, lang, t.common.serverDown));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-6 py-24">
      <Link href="/login" className="lh-back">
        <ArrowLeft size={16} aria-hidden="true" /> {R.backToSignIn}
      </Link>

      {sentTo ? (
        <div role="status">
          <span className="reset-icon" aria-hidden="true">
            <MailCheck size={30} />
          </span>
          <h1 className="text-h1 mb-4">{R.sentTitle}</h1>
          <p className="text-body text-ink-soft mb-8">{R.sentText(sentTo)}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSentTo(null);
              setEmail("");
            }}
          >
            {R.sentAgain}
          </button>
        </div>
      ) : (
        <>
          <h1 className="text-h1 mb-4">{R.forgotTitle}</h1>
          <p className="text-body text-ink-soft mb-8">{R.forgotLead}</p>
          <form onSubmit={submit} noValidate>
            <TextField
              label={t.auth.email}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error ? (
              <p className="account-status account-status-error mb-4" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn btn-primary btn-lg" disabled={busy || !email.includes("@")}>
              {busy ? R.sending : R.send}
            </button>
          </form>
        </>
      )}
    </main>
  );
}
