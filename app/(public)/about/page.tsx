import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";

export const metadata: Metadata = {
  title: "About CamPath",
  description: "Why CamPath exists, how it teaches, and who builds it.",
};

export default function AboutPage() {
  return (
    <InfoPage
      title="About CamPath"
      intro="CamPath is a free, level-based English course. It helps you find where you are, study what that level needs, and see honestly how far you have come."
    >
      <InfoSection id="why" title="Why it exists">
        <p>
          Many learners preparing for Cambridge English exams study hard but cannot say what level
          they are at or what to work on next. Course books jump between topics, and apps reward
          you for opening them rather than for learning.
        </p>
        <p>
          CamPath puts the levels in order, from A1 to C1, and gives each one the same shape:
          lessons in six skills, a Mixed Test to rehearse, and a Progress Check to show whether the
          level is secure.
        </p>
      </InfoSection>

      <InfoSection id="how" title="How it teaches">
        <ul>
          <li>
            <strong>Concept first.</strong> Every lesson explains the idea with examples before
            asking you to use it.
          </li>
          <li>
            <strong>Nothing is locked.</strong> You can open any level, lesson or test. The
            suggested order is a guide, not a gate.
          </li>
          <li>
            <strong>No points or streaks.</strong> Your record shows lessons finished, test results
            and skill mastery, which tell you more than a score would.
          </li>
          <li>
            <strong>Honest tests.</strong> Every test question has a written explanation, so a wrong
            answer teaches you something.
          </li>
        </ul>
      </InfoSection>

      <InfoSection id="teachers" title="For teachers">
        <p>
          Teachers can create a class, share a six-character join code and see each
          student&rsquo;s lessons, tests and skill mastery in one table. Assignments are marked
          complete automatically when students finish the work.
        </p>
        <p>
          <Link href="/teacher/classes">Create a class</Link>
        </p>
      </InfoSection>

      <InfoSection id="who" title="Who builds it">
        <p>
          CamPath is designed and built by Ayça Boşnak, a computer engineering student at Istanbul
          Bilgi University. The front end is written in Next.js and TypeScript, and the API in
          ASP.NET Core. The source code is open on{" "}
          <a href="https://github.com/aycabosnak/CamPath" target="_blank" rel="noreferrer">GitHub</a>.
        </p>
        <p className="info-note">
          CamPath is an independent project. It is not affiliated with or endorsed by Cambridge
          University Press &amp; Assessment. Its tests follow the style of Cambridge exams but are
          not official exam papers. See <Link href="/exams">Cambridge exams</Link> for how CamPath
          levels line up with the real qualifications.
        </p>
      </InfoSection>

      <InfoSection id="contact" title="Contact">
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}
