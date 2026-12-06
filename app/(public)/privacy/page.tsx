import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";

export const metadata: Metadata = {
  title: "Privacy notice — CamPath",
  description: "What CamPath stores, where, who can see it, and how to remove it.",
};

const SECTIONS = [
  { id: "summary", label: "In short" },
  { id: "browser", label: "Without an account" },
  { id: "account", label: "With an account" },
  { id: "classes", label: "Classes and teachers" },
  { id: "speech", label: "Listening and speaking" },
  { id: "not-collected", label: "What we do not do" },
  { id: "retention", label: "Keeping and deleting data" },
  { id: "changes", label: "Changes and contact" },
];

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy notice"
      intro="CamPath collects only what it needs to save your progress. This page lists all of it."
      updated="6 December 2026"
      sections={SECTIONS}
    >
      <InfoSection id="summary" title="In short">
        <ul>
          <li>You can use CamPath without an account. Then everything stays in your browser.</li>
          <li>With an account, CamPath stores your name, email address and learning progress.</li>
          <li>There are no adverts, no tracking cookies and no third-party analytics.</li>
          <li>CamPath never records or stores your voice.</li>
        </ul>
      </InfoSection>

      <InfoSection id="browser" title="Without an account">
        <p>
          CamPath saves your progress in your browser&rsquo;s local storage on this device. This
          includes lessons you finished, test and Progress Check results, your Placement Test
          result, skill mastery, study days and practice time.
        </p>
        <p>
          It also keeps a short log of the features you use (for example, &ldquo;started a
          lesson&rdquo;) in the same place. This log stays in your browser and is not sent to
          CamPath or anyone else.
        </p>
        <p>
          Nothing in local storage leaves your device unless you sign in. Clearing your browser data
          deletes it.
        </p>
      </InfoSection>

      <InfoSection id="account" title="With an account">
        <p>When you create an account, CamPath stores:</p>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Name and email address</td>
              <td>To sign you in and to show your name to teachers of classes you join.</td>
            </tr>
            <tr>
              <td>Password</td>
              <td>Stored only as a one-way hash. Nobody, including CamPath, can read it.</td>
            </tr>
            <tr>
              <td>Account type</td>
              <td>Student or teacher, to show the right pages.</td>
            </tr>
            <tr>
              <td>Learning progress</td>
              <td>
                The same progress listed above, so it is available on every device you sign in
                on.
              </td>
            </tr>
            <tr>
              <td>Classes</td>
              <td>Classes you created or joined, and assignments set in them.</td>
            </tr>
          </tbody>
        </table>
        <p>
          While you are signed in, your browser keeps a sign-in token in local storage so you do not
          have to sign in on every page. Signing out removes it.
        </p>
      </InfoSection>

      <InfoSection id="classes" title="Classes and teachers">
        <p>
          If you join a class, its teacher can see your name, email address, placement level,
          lessons finished, test results, skill mastery and when you last studied. Teachers see only
          students in their own classes. When you leave a class, its teacher can no longer see your
          progress.
        </p>
      </InfoSection>

      <InfoSection id="speech" title="Listening and speaking">
        <p>
          Listening lessons play recorded audio or use your device&rsquo;s built-in text-to-speech.
        </p>
        <p>
          Speaking practice uses your browser&rsquo;s speech recognition. Your browser turns what
          you say into text, and CamPath compares that text with the sentence on screen. CamPath does
          not receive, record or store your audio or the text.
        </p>
        <p className="info-note">
          Some browsers, including Google Chrome, send the audio to their own online speech service
          to turn it into text. That processing is covered by your browser provider&rsquo;s privacy
          policy, not this one. If you prefer not to use it, skip the speaking exercises; every other
          part of CamPath works without them.
        </p>
      </InfoSection>

      <InfoSection id="not-collected" title="What we do not do">
        <ul>
          <li>We do not sell or share your data.</li>
          <li>We do not show adverts or use advertising or tracking cookies.</li>
          <li>We do not use third-party analytics. Fonts are served by CamPath itself.</li>
          <li>We do not ask for your age, address, phone number or payment details.</li>
        </ul>
      </InfoSection>

      <InfoSection id="retention" title="Keeping and deleting data">
        <p>
          Account data is kept while your account exists. On your{" "}
          <Link href="/account">Account page</Link> you can:
        </p>
        <ul>
          <li>change your name or password;</li>
          <li>download a copy of everything stored in your account, as a JSON file;</li>
          <li>
            delete your account. This permanently removes your progress and class memberships,
            and any classes you teach with their assignments.
          </li>
        </ul>
        <p>
          Progress saved in your browser can be downloaded or cleared from the same page, or by
          clearing this site&rsquo;s data in your browser settings.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Changes and contact">
        <p>
          If CamPath starts collecting anything new, this page will be updated first and the date at
          the top will change. See also the <Link href="/terms">terms of use</Link>.
        </p>
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}
