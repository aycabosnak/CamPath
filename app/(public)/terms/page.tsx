import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";

export const metadata: Metadata = {
  title: "Terms of use — CamPath",
  description: "The rules for using CamPath.",
};

const SECTIONS = [
  { id: "service", label: "The service" },
  { id: "accounts", label: "Your account" },
  { id: "use", label: "Fair use" },
  { id: "teachers", label: "Teachers" },
  { id: "content", label: "Content and code" },
  { id: "exams", label: "Exams and results" },
  { id: "availability", label: "Availability" },
  { id: "changes", label: "Changes and contact" },
];

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of use"
      intro="By using CamPath you agree to these terms. They are short, and written to be read."
      updated="5 December 2026"
      sections={SECTIONS}
    >
      <InfoSection id="service" title="The service">
        <p>
          CamPath is a free English-learning website with lessons, practice, tests and class tools.
          It is an independent project and is not affiliated with or endorsed by Cambridge
          University Press &amp; Assessment.
        </p>
      </InfoSection>

      <InfoSection id="accounts" title="Your account">
        <ul>
          <li>You do not need an account to study. You need one to sync progress or use classes.</li>
          <li>Give a real email address, keep your password private and do not share your account.</li>
          <li>You are responsible for what happens under your account.</li>
          <li>
            If you are under 16, ask a parent, guardian or teacher before creating an account.
          </li>
        </ul>
      </InfoSection>

      <InfoSection id="use" title="Fair use">
        <p>Please do not:</p>
        <ul>
          <li>try to access other people&rsquo;s accounts or data;</li>
          <li>disrupt the service, for example with automated requests or attacks;</li>
          <li>use class names or assignments to post offensive or illegal content.</li>
        </ul>
        <p>Accounts that break these rules may be suspended or deleted.</p>
      </InfoSection>

      <InfoSection id="teachers" title="Teachers">
        <p>
          Teachers who create a class can see the progress of students who join it, as described in
          the <Link href="/privacy#classes">privacy notice</Link>. Use that information only to
          support those students&rsquo; learning, and follow your school&rsquo;s rules on student
          data.
        </p>
      </InfoSection>

      <InfoSection id="content" title="Content and code">
        <p>
          CamPath&rsquo;s source code is published under the MIT licence on{" "}
          <a href="https://github.com/aycabosnak/CamPath" target="_blank" rel="noreferrer">GitHub</a>.
          You may use lessons and tests for your own study and with your own classes.
        </p>
        <p>&ldquo;Cambridge&rdquo; and the exam names are trademarks of their owners and are used only to describe the exams.</p>
      </InfoSection>

      <InfoSection id="exams" title="Exams and results">
        <p>
          CamPath tests are practice in the style of Cambridge exams. They are not official papers,
          and a CamPath result does not predict or guarantee a result in any exam. Check exam
          details with Cambridge or your exam centre before you book.
        </p>
      </InfoSection>

      <InfoSection id="availability" title="Availability">
        <p>
          CamPath is provided as it is, without guarantees. We work to keep it running and your
          progress safe, but cannot promise it will always be available or free of errors. Progress
          saved only in your browser can be lost if browser data is cleared.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Changes and contact">
        <p>
          If these terms change, this page will be updated and the date at the top will change.
        </p>
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}
