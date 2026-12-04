/**
 * constants/cambridgeExams.ts
 *
 * A short, factual overview of the Cambridge English Qualifications
 * that line up with CamPath's levels. Figures come from the official
 * exam-format pages on cambridgeenglish.org (checked December 2026).
 * Exam details change, so every exam page links back to the official
 * source and tells learners to confirm there before booking.
 */

export interface ExamPaper {
  name: string;
  time: string;
  note: string;
}

export interface CambridgeExam {
  slug: string;
  name: string;
  formerName: string;
  cefr: "A2" | "B1" | "B2" | "C1" | "C2";
  scale: string;
  length: string;
  summary: string;
  canDo: string[];
  papers: ExamPaper[];
  /** Extra fact worth knowing before booking (format changes etc.). */
  notice?: string;
  /** CamPath level slugs that prepare for this exam, closest first. */
  campathLevels: string[];
  officialUrl: string;
}

export const EXAMS_LAST_CHECKED = "December 2026";

export const CAMBRIDGE_EXAMS: CambridgeExam[] = [
  {
    slug: "a2-key",
    name: "A2 Key",
    formerName: "KET",
    cefr: "A2",
    scale: "120–139",
    length: "About 2 hours, 3 papers",
    summary:
      "A first exam for learners who can handle simple, everyday situations in English.",
    canDo: [
      "Understand and use basic phrases and expressions",
      "Understand simple written English",
      "Introduce yourself and answer basic questions about yourself",
    ],
    papers: [
      { name: "Reading and Writing", time: "1 hour", note: "7 parts. Parts 1–5 test reading; parts 6–7 are short writing tasks." },
      { name: "Listening", time: "About 35 minutes", note: "5 parts. You hear each recording twice." },
      { name: "Speaking", time: "8–10 minutes", note: "Taken in pairs, with two examiners." },
    ],
    notice:
      "Cambridge is withdrawing the paper-based A2 Key after the last session in December 2026. It stays available as a digital exam, and A2 Key for Schools keeps both formats.",
    campathLevels: ["a2-pre-intermediate"],
    officialUrl: "https://www.cambridgeenglish.org/exams-and-tests/qualifications/key/format/",
  },
  {
    slug: "b1-preliminary",
    name: "B1 Preliminary",
    formerName: "PET",
    cefr: "B1",
    scale: "140–159",
    length: "About 2 hours 20 minutes, 4 papers",
    summary:
      "Shows you have practical English for everyday life: travel, study and simple work situations.",
    canDo: [
      "Read simple textbooks and articles",
      "Write emails and short texts on everyday subjects",
      "Understand factual information and opinions in conversation",
    ],
    papers: [
      { name: "Reading", time: "45 minutes", note: "6 parts, 32 questions." },
      { name: "Writing", time: "45 minutes", note: "2 parts: an email and an article or story." },
      { name: "Listening", time: "About 30 minutes", note: "4 parts. You hear each recording twice." },
      { name: "Speaking", time: "12–17 minutes", note: "Taken in pairs (or a group of three), with two examiners." },
    ],
    campathLevels: ["b1-intermediate", "b1-plus-upper-intermediate"],
    officialUrl: "https://www.cambridgeenglish.org/exams-and-tests/qualifications/preliminary/format/",
  },
  {
    slug: "b2-first",
    name: "B2 First",
    formerName: "FCE",
    cefr: "B2",
    scale: "160–179",
    length: "About 3.5 hours, 4 papers",
    summary:
      "Shows you can live, work or study in English: follow the news, argue a point and handle most conversations.",
    canDo: [
      "Communicate face-to-face, giving opinions and presenting arguments",
      "Follow the news and longer talks",
      "Write clear, detailed texts such as essays, reviews and reports",
    ],
    papers: [
      { name: "Reading and Use of English", time: "1 hour 15 minutes", note: "7 parts mixing grammar, vocabulary and reading." },
      { name: "Writing", time: "1 hour 20 minutes", note: "2 pieces, such as an essay, article, review or report." },
      { name: "Listening", time: "About 40 minutes", note: "4 parts." },
      { name: "Speaking", time: "14 minutes", note: "Taken in pairs, with two examiners." },
    ],
    campathLevels: ["b2-pre-advanced", "b1-plus-upper-intermediate"],
    officialUrl: "https://www.cambridgeenglish.org/exams-and-tests/qualifications/first/format/",
  },
  {
    slug: "c1-advanced",
    name: "C1 Advanced",
    formerName: "CAE",
    cefr: "C1",
    scale: "180–199",
    length: "About 4 hours, 4 papers",
    summary:
      "An advanced qualification for university study and professional work in English.",
    canDo: [
      "Follow academic courses and seminars in English",
      "Communicate effectively at managerial and professional level",
      "Write well-structured, persuasive texts",
    ],
    papers: [
      { name: "Reading and Use of English", time: "1 hour 30 minutes", note: "8 parts, 56 questions, about 3,000–3,500 words of reading." },
      { name: "Writing", time: "1 hour 30 minutes", note: "2 pieces: a compulsory essay and one choice task." },
      { name: "Listening", time: "About 40 minutes", note: "4 parts." },
      { name: "Speaking", time: "15 minutes", note: "Taken in pairs, with two examiners." },
    ],
    campathLevels: ["c1-advanced"],
    officialUrl: "https://www.cambridgeenglish.org/exams-and-tests/qualifications/advanced/format/",
  },
  {
    slug: "c2-proficiency",
    name: "C2 Proficiency",
    formerName: "CPE",
    cefr: "C2",
    scale: "200–230",
    length: "About 4 hours, 4 papers",
    summary:
      "The highest Cambridge English Qualification: English at an exceptional, near-native level.",
    canDo: [
      "Study at postgraduate and doctoral level",
      "Handle highly complex academic and professional material",
      "Express yourself precisely, with subtle shades of meaning",
    ],
    papers: [
      { name: "Reading and Use of English", time: "1 hour 30 minutes", note: "7 parts." },
      { name: "Writing", time: "1 hour 30 minutes", note: "2 pieces, including a compulsory summary essay." },
      { name: "Listening", time: "About 40 minutes", note: "4 parts." },
      { name: "Speaking", time: "16 minutes", note: "Taken in pairs, with two examiners." },
    ],
    campathLevels: [],
    officialUrl: "https://www.cambridgeenglish.org/exams-and-tests/qualifications/proficiency/format/",
  },
];

export function getExamBySlug(slug: string): CambridgeExam | null {
  return CAMBRIDGE_EXAMS.find((exam) => exam.slug === slug) ?? null;
}
