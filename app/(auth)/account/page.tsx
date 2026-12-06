"use client";

/**
 * Account — profile, password, your data, and deleting the account.
 *
 * Signed out, the page still lets people download or clear what is
 * saved in this browser, since that is all CamPath holds for them.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { AUTH_CHANGED_EVENT, readSession, type AuthSession } from "@/lib/authSession";
import { signOut } from "@/services/authService";
import {
  changePassword,
  clearBrowserData,
  deleteAccount,
  downloadAccountData,
  downloadBrowserData,
  hasBrowserData,
  renameAccount,
} from "@/services/accountService";
import { TextField } from "@/components/ui/Form";
import { formatDate } from "@/lib/formatDate";
import { useI18n } from "@/lib/i18n/client";
import { apiErrorText } from "@/lib/i18n/apiErrors";

type Status = { tone: "ok" | "error"; text: string } | null;

function StatusLine({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <p
      role={status.tone === "error" ? "alert" : "status"}
      className={status.tone === "error" ? "account-status account-status-error" : "account-status"}
    >
      {status.text}
    </p>
  );
}

function useErrorText() {
  const { t, lang } = useI18n();
  return (e: unknown) => apiErrorText(e, lang, t.common.serverDown);
}

export default function AccountPage() {
  const { t } = useI18n();
  const C = t.account;
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined);
  const [browserData, setBrowserData] = useState(false);
  const [justDeleted, setJustDeleted] = useState(false);

  useEffect(() => {
    const read = () => {
      setSession(readSession());
      setBrowserData(hasBrowserData());
    };
    read();
    setJustDeleted(new URLSearchParams(window.location.search).get("deleted") === "1");
    window.addEventListener(AUTH_CHANGED_EVENT, read);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, read);
  }, []);

  if (session === undefined) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-24">
        <p className="text-small text-ink-soft">{t.common.loading}</p>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <header className="mb-10">
        <h1 className="text-display-l mb-3">{C.title}</h1>
        <p className="text-body-l text-ink-soft">
          {session ? C.leadIn : C.leadOut}
        </p>
      </header>

      {justDeleted && !session ? (
        <p role="status" className="info-note mb-8">
          {C.deleted}
        </p>
      ) : null}

      {session ? (
        <>
          <ProfileSection session={session} />
          <PasswordSection />
          <DataSection signedIn browserData={browserData} />
          <section className="account-section">
            <h2 className="text-h2 mb-2">{C.signOutTitle}</h2>
            <p className="text-body text-ink-soft mb-5">
              {C.signOutText}
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => signOut()}>
              {C.signOutBtn}
            </button>
          </section>
          <DeleteSection session={session} />
        </>
      ) : (
        <>
          <section className="account-section">
            <h2 className="text-h2 mb-2">{C.everywhereTitle}</h2>
            <p className="text-body text-ink-soft mb-5">
              {C.everywhereText}
            </p>
            <Link href="/login" className="btn btn-primary">{C.everywhereBtn}</Link>
          </section>
          <DataSection signedIn={false} browserData={browserData} />
        </>
      )}

      <p className="text-small text-ink-soft mt-10">
        {C.privacy} <Link href="/privacy" className="underline underline-offset-2">{C.privacyLink}</Link>.
      </p>
    </main>
  );
}

/* ------------------------------------------------------------ Profile */

function ProfileSection({ session }: { session: AuthSession }) {
  const { t, lang } = useI18n();
  const C = t.account;
  const errorText = useErrorText();
  const [name, setName] = useState(session.user.displayName);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const changed = name.trim() !== session.user.displayName && name.trim().length > 0;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      await renameAccount(name.trim());
      setStatus({ tone: "ok", text: C.nameSaved });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-h2 mb-5">{C.profile}</h2>
      <dl className="account-facts">
        <div><dt>{t.auth.email}</dt><dd>{session.user.email}</dd></div>
        <div><dt>{C.type}</dt><dd>{session.user.role === "teacher" ? t.common.teacher : t.common.student}</dd></div>
        <div><dt>{C.since}</dt><dd>{formatDate(session.user.createdAt, lang)}</dd></div>
      </dl>
      <form onSubmit={save} className="account-form">
        <TextField
          label={t.auth.name}
          value={name}
          maxLength={60}
          autoComplete="name"
          onChange={(e) => setName(e.target.value)}
        />
        <p className="text-small text-ink-soft -mt-2 mb-4">{C.nameHint}</p>
        <button type="submit" className="btn btn-primary" disabled={!changed || busy}>
          {busy ? C.saving : C.saveName}
        </button>
        <StatusLine status={status} />
      </form>
    </section>
  );
}

/* ----------------------------------------------------------- Password */

function PasswordSection() {
  const { t } = useI18n();
  const C = t.account;
  const errorText = useErrorText();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const mismatch = confirm.length > 0 && confirm !== next;
  const tooShort = next.length > 0 && next.length < 8;
  const ready = current.length > 0 && next.length >= 8 && next === confirm;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setStatus(null);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setStatus({ tone: "ok", text: C.changed });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="password-heading">
      <h2 id="password-heading" className="text-h2 mb-5">{C.password}</h2>
      <form onSubmit={submit} className="account-form">
        <TextField
          label={C.current}
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <TextField
          label={C.new}
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={tooShort ? C.tooShort : undefined}
        />
        <TextField
          label={C.repeat}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? C.mismatch : undefined}
        />
        <button type="submit" className="btn btn-primary" disabled={!ready || busy}>
          {busy ? C.changing : C.change}
        </button>
        <StatusLine status={status} />
      </form>
    </section>
  );
}

/* --------------------------------------------------------------- Data */

function DataSection({ signedIn, browserData }: { signedIn: boolean; browserData: boolean }) {
  const { t } = useI18n();
  const C = t.account;
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  async function downloadAccount() {
    setBusy(true);
    setStatus(null);
    try {
      await downloadAccountData();
      setStatus({ tone: "ok", text: C.downloaded("campath-account-data.json") });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="data-heading">
      <h2 id="data-heading" className="text-h2 mb-2">{C.data}</h2>
      <p className="text-body text-ink-soft mb-5">
        {C.dataText}
      </p>
      <div className="flex flex-wrap gap-3">
        {signedIn ? (
          <button type="button" className="btn btn-primary" onClick={downloadAccount} disabled={busy}>
            {busy ? C.preparing : C.downloadAccount}
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            downloadBrowserData();
            setStatus({ tone: "ok", text: C.downloaded("campath-browser-data.json") });
          }}
          disabled={!browserData}
        >
          {C.downloadBrowser}
        </button>
      </div>
      <StatusLine status={status} />

      {!signedIn && browserData ? (
        <div className="mt-8">
          <h3 className="text-h3 mb-2">{C.clearTitle}</h3>
          <p className="text-body text-ink-soft mb-4">
            {C.clearText}
          </p>
          {confirmClear ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  clearBrowserData();
                  setConfirmClear(false);
                  setStatus({ tone: "ok", text: C.cleared });
                }}
              >
                {C.clearYes}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(false)}>
                {C.keep}
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(true)}>
              {C.clearBtn}
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------- Delete */

function DeleteSection({ session }: { session: AuthSession }) {
  const { t } = useI18n();
  const C = t.account;
  const errorText = useErrorText();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [understood, setUnderstood] = useState(false);
  const [clearBrowser, setClearBrowser] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const isTeacher = session.user.role === "teacher";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!understood || !password) return;
    setBusy(true);
    setStatus(null);
    try {
      await deleteAccount(password, clearBrowser);
      window.location.assign("/account?deleted=1");
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
      setBusy(false);
    }
  }

  return (
    <section className="account-section account-danger" aria-labelledby="delete-heading">
      <h2 id="delete-heading" className="text-h2 mb-2">{C.deleteTitle}</h2>
      <p className="text-body text-ink-soft mb-4">
        {isTeacher ? C.deleteTextTeacher : C.deleteTextStudent}
      </p>

      {!open ? (
        <button type="button" className="btn btn-danger-outline" onClick={() => setOpen(true)}>
          {C.deleteOpen}
        </button>
      ) : (
        <form onSubmit={submit} className="account-form">
          <TextField
            label={C.yourPassword}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label className="account-check">
            <input type="checkbox" checked={clearBrowser} onChange={(e) => setClearBrowser(e.target.checked)} />
            <span>{C.alsoBrowser}</span>
          </label>
          <label className="account-check">
            <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
            <span>{C.understand}</span>
          </label>
          <div className="flex flex-wrap gap-3 mt-2">
            <button type="submit" className="btn btn-danger" disabled={!understood || !password || busy}>
              {busy ? C.deleting : C.deleteBtn}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)} disabled={busy}>
              {t.common.cancel}
            </button>
          </div>
          <StatusLine status={status} />
        </form>
      )}
    </section>
  );
}
