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

function errorText(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong. Try again.";
}

export default function AccountPage() {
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
        <p className="text-small text-ink-soft">Loading…</p>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <header className="mb-10">
        <h1 className="text-display-l mb-3">Account</h1>
        <p className="text-body-l text-ink-soft">
          {session
            ? "Your details, your password and the data CamPath keeps for you."
            : "You are not signed in, so your progress is saved only in this browser."}
        </p>
      </header>

      {justDeleted && !session ? (
        <p role="status" className="info-note mb-8">
          Your account has been deleted. You can keep studying without an account.
        </p>
      ) : null}

      {session ? (
        <>
          <ProfileSection session={session} />
          <PasswordSection />
          <DataSection signedIn browserData={browserData} />
          <section className="account-section">
            <h2 className="text-h2 mb-2">Sign out</h2>
            <p className="text-body text-ink-soft mb-5">
              Your progress stays in this browser and in your account.
            </p>
            <button type="button" className="btn btn-secondary" onClick={() => signOut()}>
              Sign out on this device
            </button>
          </section>
          <DeleteSection session={session} />
        </>
      ) : (
        <>
          <section className="account-section">
            <h2 className="text-h2 mb-2">Keep your progress everywhere</h2>
            <p className="text-body text-ink-soft mb-5">
              With a free account your progress is saved to your account and available on every
              device. What you have done in this browser is added when you sign in.
            </p>
            <Link href="/login" className="btn btn-primary">Sign in or create an account</Link>
          </section>
          <DataSection signedIn={false} browserData={browserData} />
        </>
      )}

      <p className="text-small text-ink-soft mt-10">
        Read what CamPath stores in the <Link href="/privacy" className="underline underline-offset-2">privacy notice</Link>.
      </p>
    </main>
  );
}

/* ------------------------------------------------------------ Profile */

function ProfileSection({ session }: { session: AuthSession }) {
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
      setStatus({ tone: "ok", text: "Name saved." });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="profile-heading">
      <h2 id="profile-heading" className="text-h2 mb-5">Profile</h2>
      <dl className="account-facts">
        <div><dt>Email</dt><dd>{session.user.email}</dd></div>
        <div><dt>Account type</dt><dd>{session.user.role === "teacher" ? "Teacher" : "Student"}</dd></div>
        <div><dt>Member since</dt><dd>{formatDate(session.user.createdAt)}</dd></div>
      </dl>
      <form onSubmit={save} className="account-form">
        <TextField
          label="Name"
          value={name}
          maxLength={60}
          autoComplete="name"
          onChange={(e) => setName(e.target.value)}
        />
        <p className="text-small text-ink-soft -mt-2 mb-4">Teachers of classes you join see this name.</p>
        <button type="submit" className="btn btn-primary" disabled={!changed || busy}>
          {busy ? "Saving…" : "Save name"}
        </button>
        <StatusLine status={status} />
      </form>
    </section>
  );
}

/* ----------------------------------------------------------- Password */

function PasswordSection() {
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
      setStatus({ tone: "ok", text: "Password changed. Use the new one next time you sign in." });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="password-heading">
      <h2 id="password-heading" className="text-h2 mb-5">Password</h2>
      <form onSubmit={submit} className="account-form">
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={tooShort ? "Use at least 8 characters." : undefined}
        />
        <TextField
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? "The passwords do not match." : undefined}
        />
        <button type="submit" className="btn btn-primary" disabled={!ready || busy}>
          {busy ? "Changing…" : "Change password"}
        </button>
        <StatusLine status={status} />
      </form>
    </section>
  );
}

/* --------------------------------------------------------------- Data */

function DataSection({ signedIn, browserData }: { signedIn: boolean; browserData: boolean }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  async function downloadAccount() {
    setBusy(true);
    setStatus(null);
    try {
      await downloadAccountData();
      setStatus({ tone: "ok", text: "Downloaded campath-account-data.json." });
    } catch (err) {
      setStatus({ tone: "error", text: errorText(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="account-section" aria-labelledby="data-heading">
      <h2 id="data-heading" className="text-h2 mb-2">Your data</h2>
      <p className="text-body text-ink-soft mb-5">
        Download a copy as a JSON file you can open in any text editor.
      </p>
      <div className="flex flex-wrap gap-3">
        {signedIn ? (
          <button type="button" className="btn btn-primary" onClick={downloadAccount} disabled={busy}>
            {busy ? "Preparing…" : "Download account data"}
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            downloadBrowserData();
            setStatus({ tone: "ok", text: "Downloaded campath-browser-data.json." });
          }}
          disabled={!browserData}
        >
          Download data in this browser
        </button>
      </div>
      <StatusLine status={status} />

      {!signedIn && browserData ? (
        <div className="mt-8">
          <h3 className="text-h3 mb-2">Clear this browser</h3>
          <p className="text-body text-ink-soft mb-4">
            Removes your lessons, test results and Placement Test result from this browser. This
            cannot be undone.
          </p>
          {confirmClear ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  clearBrowserData();
                  setConfirmClear(false);
                  setStatus({ tone: "ok", text: "Progress removed from this browser." });
                }}
              >
                Yes, remove my progress
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={() => setConfirmClear(true)}>
              Clear progress in this browser
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------- Delete */

function DeleteSection({ session }: { session: AuthSession }) {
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
      <h2 id="delete-heading" className="text-h2 mb-2">Delete account</h2>
      <p className="text-body text-ink-soft mb-4">
        This permanently deletes your account and the progress saved in it
        {isTeacher ? ", and every class you teach with its assignments" : ", and removes you from your classes"}.
        It cannot be undone. Download your data first if you want a copy.
      </p>

      {!open ? (
        <button type="button" className="btn btn-danger-outline" onClick={() => setOpen(true)}>
          Delete my account…
        </button>
      ) : (
        <form onSubmit={submit} className="account-form">
          <TextField
            label="Your password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label className="account-check">
            <input type="checkbox" checked={clearBrowser} onChange={(e) => setClearBrowser(e.target.checked)} />
            <span>Also remove progress saved in this browser</span>
          </label>
          <label className="account-check">
            <input type="checkbox" checked={understood} onChange={(e) => setUnderstood(e.target.checked)} />
            <span>I understand this cannot be undone</span>
          </label>
          <div className="flex flex-wrap gap-3 mt-2">
            <button type="submit" className="btn btn-danger" disabled={!understood || !password || busy}>
              {busy ? "Deleting…" : "Delete account permanently"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </button>
          </div>
          <StatusLine status={status} />
        </form>
      )}
    </section>
  );
}
