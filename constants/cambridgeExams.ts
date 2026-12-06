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
  /** Turkish wording of the descriptive fields (same facts). */
  tr: {
    length: string;
    summary: string;
    canDo: string[];
    papers: ExamPaper[];
    notice?: string;
  };
}

/** The exam text in the interface language. Facts are identical. */
export function localizeExam(exam: CambridgeExam, lang: string) {
  if (lang !== "tr") return { length: exam.length, summary: exam.summary, canDo: exam.canDo, papers: exam.papers, notice: exam.notice };
  return exam.tr;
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
    tr: {
      length: "Yaklaşık 2 saat, 3 bölüm",
      summary: "Gündelik, basit durumlarda İngilizce kullanabilen öğrenciler için ilk sınav.",
      canDo: [
        "Temel kalıpları ve ifadeleri anlayıp kullanabilirsin",
        "Basit yazılı İngilizceyi anlayabilirsin",
        "Kendini tanıtıp kendinle ilgili basit soruları cevaplayabilirsin",
      ],
      papers: [
        { name: "Okuma ve Yazma", time: "1 saat", note: "7 bölüm. 1–5. bölümler okuma, 6–7. bölümler kısa yazma görevleri." },
        { name: "Dinleme", time: "Yaklaşık 35 dakika", note: "5 bölüm. Her kaydı iki kez dinlersin." },
        { name: "Konuşma", time: "8–10 dakika", note: "İki kişilik gruplar halinde, iki sınav görevlisiyle." },
      ],
      notice:
        "Cambridge, kağıt üzerinde yapılan A2 Key sınavını Aralık 2026'daki son oturumdan sonra kaldırıyor. Sınav dijital olarak devam ediyor; A2 Key for Schools ise iki formatta da yapılmaya devam ediyor.",
    },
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
    tr: {
      length: "Yaklaşık 2 saat 20 dakika, 4 bölüm",
      summary: "Gündelik hayat için işe yarar İngilizcen olduğunu gösterir: seyahat, okul ve basit iş durumları.",
      canDo: [
        "Basit ders kitaplarını ve makaleleri okuyabilirsin",
        "Gündelik konularda e-posta ve kısa metinler yazabilirsin",
        "Konuşmalardaki bilgileri ve fikirleri anlayabilirsin",
      ],
      papers: [
        { name: "Okuma", time: "45 dakika", note: "6 bölüm, 32 soru." },
        { name: "Yazma", time: "45 dakika", note: "2 bölüm: bir e-posta ve bir makale ya da hikâye." },
        { name: "Dinleme", time: "Yaklaşık 30 dakika", note: "4 bölüm. Her kaydı iki kez dinlersin." },
        { name: "Konuşma", time: "12–17 dakika", note: "İki ya da üç kişilik gruplar halinde, iki sınav görevlisiyle." },
      ],
    },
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
    tr: {
      length: "Yaklaşık 3,5 saat, 4 bölüm",
      summary: "İngilizce yaşayabileceğini, çalışabileceğini ya da okuyabileceğini gösterir: haberleri takip etmek, fikrini savunmak ve çoğu konuşmayı yürütmek.",
      canDo: [
        "Yüz yüze konuşmalarda fikir belirtip görüşünü savunabilirsin",
        "Haberleri ve uzun konuşmaları takip edebilirsin",
        "Kompozisyon, inceleme ve rapor gibi açık ve ayrıntılı metinler yazabilirsin",
      ],
      papers: [
        { name: "Okuma ve Dil Kullanımı", time: "1 saat 15 dakika", note: "Dilbilgisi, kelime ve okumayı karıştıran 7 bölüm." },
        { name: "Yazma", time: "1 saat 20 dakika", note: "2 metin: kompozisyon, makale, inceleme ya da rapor gibi." },
        { name: "Dinleme", time: "Yaklaşık 40 dakika", note: "4 bölüm." },
        { name: "Konuşma", time: "14 dakika", note: "İki kişilik gruplar halinde, iki sınav görevlisiyle." },
      ],
    },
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
    tr: {
      length: "Yaklaşık 4 saat, 4 bölüm",
      summary: "İngilizce üniversite eğitimi ve profesyonel iş hayatı için ileri düzey bir yeterlilik.",
      canDo: [
        "İngilizce verilen üniversite derslerini ve seminerleri takip edebilirsin",
        "Yönetici ve profesyonel düzeyde etkili iletişim kurabilirsin",
        "İyi düzenlenmiş, ikna edici metinler yazabilirsin",
      ],
      papers: [
        { name: "Okuma ve Dil Kullanımı", time: "1 saat 30 dakika", note: "8 bölüm, 56 soru, yaklaşık 3.000–3.500 kelimelik okuma." },
        { name: "Yazma", time: "1 saat 30 dakika", note: "2 metin: zorunlu bir kompozisyon ve seçmeli bir görev." },
        { name: "Dinleme", time: "Yaklaşık 40 dakika", note: "4 bölüm." },
        { name: "Konuşma", time: "15 dakika", note: "İki kişilik gruplar halinde, iki sınav görevlisiyle." },
      ],
    },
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
    tr: {
      length: "Yaklaşık 4 saat, 4 bölüm",
      summary: "En yüksek Cambridge İngilizce yeterliliği: anadile yakın, çok ileri düzeyde İngilizce.",
      canDo: [
        "Yüksek lisans ve doktora düzeyinde eğitim alabilirsin",
        "Çok karmaşık akademik ve profesyonel metinlerle başa çıkabilirsin",
        "Kendini ince anlam farklarıyla, tam olarak ifade edebilirsin",
      ],
      papers: [
        { name: "Okuma ve Dil Kullanımı", time: "1 saat 30 dakika", note: "7 bölüm." },
        { name: "Yazma", time: "1 saat 30 dakika", note: "Zorunlu bir özet kompozisyonu dahil 2 metin." },
        { name: "Dinleme", time: "Yaklaşık 40 dakika", note: "4 bölüm." },
        { name: "Konuşma", time: "16 dakika", note: "İki kişilik gruplar halinde, iki sınav görevlisiyle." },
      ],
    },
  },
];

export function getExamBySlug(slug: string): CambridgeExam | null {
  return CAMBRIDGE_EXAMS.find((exam) => exam.slug === slug) ?? null;
}
