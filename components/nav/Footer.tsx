import Link from "next/link";
import { TEST_LEVELS } from "@/constants/testLevels";
import { getT } from "@/lib/i18n/server";

const LEVELS = TEST_LEVELS.filter((level) => level.cefr !== null);

export function Footer() {
  const t = getT();
  const f = t.footer;
  const platform = [
    { label: f.allLevels, href: "/learn" },
    { label: f.weakest, href: "/practice" },
    { label: f.journey, href: "/my-journey" },
    { label: f.placement, href: "/level-test" },
    { label: f.classes, href: "/my-classes" },
    { label: f.teachers, href: "/teacher/classes" },
    { label: f.signIn, href: "/login" },
  ];
  const about = [
    { label: f.aboutUs, href: "/about" },
    { label: f.exams, href: "/exams" },
    { label: f.faq, href: "/faq" },
    { label: f.privacy, href: "/privacy" },
    { label: f.terms, href: "/terms" },
  ];

  return (
    <footer className="site-footer">
      <div className="max-w-4xl mx-auto px-6 py-14">
        <div className="grid gap-10 footer-grid">
          <div>
            <Link href="/" className="site-brand">CamPath</Link>
            <p className="text-small text-ink-soft mt-3 max-w-xs">{f.tagline}</p>
          </div>

          <FooterColumn title={f.levels} links={LEVELS.map((l) => ({ label: `${l.shortLabel} ${t.levelNames[l.slug] ?? l.title}`, href: `/tests/${l.slug}` }))} />
          <FooterColumn title={f.platform} links={platform} />
          <FooterColumn title={f.about} links={about} />
        </div>

        <div className="footer-legal">
          <p className="text-caption normal-case mb-2">
            © {new Date().getFullYear()} CamPath. {f.note}
          </p>
          <p className="text-caption normal-case">{f.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="card-eyebrow mb-3">{title}</p>
      <ul className="footer-link-list">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-small text-ink-soft">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
