import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, ContactLine } from "@/components/content/InfoPage";
import { getLang } from "@/lib/i18n/server";

export function generateMetadata(): Metadata {
  return getLang() === "tr"
    ? { title: "Sık sorulan sorular — CamPath", description: "CamPath'te hesaplar, ilerleme, seviyeler, testler, konuşma alıştırması ve sınıflar." }
    : { title: "Frequently asked questions — CamPath", description: "Accounts, progress, levels, tests, speaking practice and classes on CamPath." };
}

interface Faq {
  q: string;
  a: React.ReactNode;
}

const GROUPS_EN: { title: string; items: Faq[] }[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "Is CamPath free?",
        a: <p>Yes. Every level, lesson, practice set and test is free, and there are no paid upgrades.</p>,
      },
      {
        q: "Do I need an account?",
        a: (
          <p>
            No. You can study without signing in, and your progress is saved in this browser. Create
            an account if you want to keep your progress on other devices or join a teacher&rsquo;s
            class.
          </p>
        ),
      },
      {
        q: "Where should I start?",
        a: (
          <p>
            Take the <Link href="/level-test">Placement Test</Link>. It takes about 15 minutes,
            covers six skills and recommends a level. If you already know your level, go straight to{" "}
            <Link href="/learn">Learn</Link>.
          </p>
        ),
      },
    ],
  },
  {
    title: "Levels and tests",
    items: [
      {
        q: "What do A1, B2 and the other levels mean?",
        a: (
          <p>
            They are levels of the Common European Framework of Reference (CEFR), the international
            scale Cambridge exams also use. A1 is a beginner; C1 is an advanced user who can study
            or work in English.
          </p>
        ),
      },
      {
        q: "What is B1+?",
        a: (
          <p>
            B1+ is not an official CEFR level. It is a bridge between B1 and B2 for consolidating
            grammar and vocabulary before the jump to upper-intermediate work.
          </p>
        ),
      },
      {
        q: "Why is there no C2 level?",
        a: <p>C2 content is not built yet. The route map shows it so you can see where it will go.</p>,
      },
      {
        q: "What is the difference between a Mixed Test and a Progress Check?",
        a: (
          <p>
            A Mixed Test is a rehearsal across the skills of a level; take it as often as you like.
            The Progress Check is the level&rsquo;s exit test. Completing it records a milestone in
            My Journey and updates your skill mastery.
          </p>
        ),
      },
      {
        q: "Will CamPath tell me my Cambridge exam result?",
        a: (
          <p>
            No. CamPath tests are written in the style of Cambridge exams but are not official
            papers, and their scores are not Cambridge scale scores. They show which level you are
            secure at and what to work on. See <Link href="/exams">Cambridge exams</Link> for which
            exam matches each level.
          </p>
        ),
      },
    ],
  },
  {
    title: "Progress and accounts",
    items: [
      {
        q: "Where is my progress saved?",
        a: (
          <p>
            Always in this browser. When you sign in, it is also saved to your CamPath account and
            merged with progress from your other devices.
          </p>
        ),
      },
      {
        q: "I studied before creating an account. Will I lose that progress?",
        a: <p>No. The first time you sign in, progress already in this browser is added to your account.</p>,
      },
      {
        q: "How do I delete my account or download my data?",
        a: (
          <p>
            Open your <Link href="/account">Account page</Link>. You can download everything stored in
            your account, change your password, or delete the account permanently.
          </p>
        ),
      },
      {
        q: "What happens if I clear my browser data?",
        a: (
          <p>
            Without an account, your progress is deleted with it. With an account, sign in again and
            your progress comes back.
          </p>
        ),
      },
    ],
  },
  {
    title: "Listening and speaking",
    items: [
      {
        q: "Which browsers support speaking practice?",
        a: (
          <p>
            Speaking practice uses your browser&rsquo;s speech recognition, which works in Chrome,
            Edge and Safari. Firefox does not support it yet; listening lessons work everywhere.
          </p>
        ),
      },
      {
        q: "Is my voice recorded?",
        a: (
          <p>
            CamPath does not record or store your voice. Your browser turns speech into text and
            CamPath compares the text with the sentence. Some browsers, including Chrome, send the
            audio to their own speech service to do this. Read the{" "}
            <Link href="/privacy#speech">privacy notice</Link> for details.
          </p>
        ),
      },
      {
        q: "Speaking practice cannot hear me. What should I check?",
        a: (
          <p>
            Allow microphone access when the browser asks, check that the right microphone is
            selected in your system settings, and speak after the button shows it is listening.
          </p>
        ),
      },
    ],
  },
  {
    title: "Classes",
    items: [
      {
        q: "How do I join my teacher's class?",
        a: (
          <p>
            Sign in, open <Link href="/my-classes">My Classes</Link> and enter the six-character
            code your teacher gave you.
          </p>
        ),
      },
      {
        q: "What can my teacher see?",
        a: (
          <p>
            Your name, email address, placement level, lessons finished, test results, skill mastery
            and when you last studied. Teachers only see students in their own classes. You can
            leave a class at any time from My Classes.
          </p>
        ),
      },
    ],
  },
];

const GROUPS_TR: { title: string; items: Faq[] }[] = [
  {
    title: "Başlarken",
    items: [
      {
        q: "CamPath ücretsiz mi?",
        a: <p>Evet. Bütün seviyeler, dersler, alıştırmalar ve testler ücretsiz. Ücretli bir paket yok.</p>,
      },
      {
        q: "Hesap açmam gerekiyor mu?",
        a: (
          <p>
            Hayır. Giriş yapmadan çalışabilirsin, ilerlemen bu tarayıcıda kaydedilir. İlerlemeni
            başka cihazlarda da kullanmak ya da öğretmeninin sınıfına katılmak istersen hesap aç.
          </p>
        ),
      },
      {
        q: "Nereden başlamalıyım?",
        a: (
          <p>
            <Link href="/level-test">Seviye testini</Link> çöz. Yaklaşık 15 dakika sürer, altı
            beceriye bakar ve sana bir seviye önerir. Seviyeni zaten biliyorsan doğrudan{" "}
            <Link href="/learn">Seviyeler</Link> sayfasına git.
          </p>
        ),
      },
    ],
  },
  {
    title: "Seviyeler ve testler",
    items: [
      {
        q: "A1, B2 gibi seviyeler ne anlama geliyor?",
        a: (
          <p>
            Bunlar Avrupa Dilleri Ortak Çerçeve Programı&apos;nın (CEFR) seviyeleri. Cambridge
            sınavları da bu uluslararası ölçeği kullanır. A1 yeni başlayan, C1 ise İngilizce okuyup
            çalışabilen ileri düzey bir kullanıcıdır.
          </p>
        ),
      },
      {
        q: "B1+ nedir?",
        a: (
          <p>
            B1+ resmi bir CEFR seviyesi değil. B2&apos;ye geçmeden önce dilbilgisini ve kelimeleri
            pekiştirmek için B1 ile B2 arasında bir köprü.
          </p>
        ),
      },
      {
        q: "Neden C2 seviyesi yok?",
        a: <p>C2 içerikleri henüz hazır değil. Yol haritasında nereye geleceğini görebilmen için gösteriliyor.</p>,
      },
      {
        q: "Deneme testi ile bitirme testi arasındaki fark ne?",
        a: (
          <p>
            Deneme testi, seviyenin bütün becerilerinden bir provadır; istediğin kadar çözebilirsin.
            Bitirme testi seviyenin çıkış testidir. Bitirdiğinde Yolculuğum&apos;da seviye
            tamamlandı olarak görünür ve becerilerin güncellenir.
          </p>
        ),
      },
      {
        q: "CamPath bana Cambridge sınav sonucumu söyler mi?",
        a: (
          <p>
            Hayır. CamPath testleri Cambridge sınavlarının tarzında yazıldı ama resmi sınav değil,
            puanları da Cambridge ölçeğindeki puanlar değil. Hangi seviyede sağlam olduğunu ve neye
            çalışman gerektiğini gösterir. Hangi sınavın hangi seviyeye denk geldiğini{" "}
            <Link href="/exams">Cambridge sınavları</Link> sayfasında görebilirsin.
          </p>
        ),
      },
    ],
  },
  {
    title: "İlerleme ve hesaplar",
    items: [
      {
        q: "İlerlemem nerede kaydediliyor?",
        a: (
          <p>
            Her zaman bu tarayıcıda. Giriş yaptığında CamPath hesabına da kaydedilir ve diğer
            cihazlarındaki ilerlemeyle birleştirilir.
          </p>
        ),
      },
      {
        q: "Hesap açmadan önce çalıştım. O ilerleme kaybolur mu?",
        a: <p>Hayır. İlk giriş yaptığında bu tarayıcıdaki ilerlemen hesabına eklenir.</p>,
      },
      {
        q: "Hesabımı nasıl silerim ya da verilerimi nasıl indiririm?",
        a: (
          <p>
            <Link href="/account">Hesabım</Link> sayfasını aç. Orada hesabındaki her şeyi
            indirebilir, şifreni değiştirebilir ya da hesabını kalıcı olarak silebilirsin.
          </p>
        ),
      },
      {
        q: "Tarayıcı verilerimi silersem ne olur?",
        a: (
          <p>
            Hesabın yoksa ilerlemen de silinir. Hesabın varsa tekrar giriş yaptığında ilerlemen geri
            gelir.
          </p>
        ),
      },
    ],
  },
  {
    title: "Dinleme ve konuşma",
    items: [
      {
        q: "Konuşma alıştırması hangi tarayıcılarda çalışıyor?",
        a: (
          <p>
            Konuşma alıştırması tarayıcının konuşma tanıma özelliğini kullanır; Chrome, Edge ve
            Safari&apos;de çalışır. Firefox henüz desteklemiyor. Dinleme dersleri her yerde çalışır.
          </p>
        ),
      },
      {
        q: "Sesim kaydediliyor mu?",
        a: (
          <p>
            CamPath sesini kaydetmez ve saklamaz. Tarayıcın söylediklerini yazıya çevirir, CamPath
            de bu yazıyı cümleyle karşılaştırır. Chrome dahil bazı tarayıcılar bunun için sesi kendi
            konuşma hizmetlerine gönderir. Ayrıntılar için{" "}
            <Link href="/privacy#speech">gizlilik metnine</Link> bak.
          </p>
        ),
      },
      {
        q: "Konuşma alıştırması beni duymuyor. Neye bakmalıyım?",
        a: (
          <p>
            Tarayıcı sorduğunda mikrofon izni ver, sistem ayarlarında doğru mikrofonun seçili
            olduğunu kontrol et ve buton dinlediğini gösterdikten sonra konuş.
          </p>
        ),
      },
    ],
  },
  {
    title: "Sınıflar",
    items: [
      {
        q: "Öğretmenimin sınıfına nasıl katılırım?",
        a: (
          <p>
            Giriş yap, <Link href="/my-classes">Sınıflarım</Link> sayfasını aç ve öğretmeninin
            verdiği altı karakterlik kodu yaz.
          </p>
        ),
      },
      {
        q: "Öğretmenim neleri görebilir?",
        a: (
          <p>
            Adını, e-posta adresini, seviye testi sonucunu, bitirdiğin dersleri, test sonuçlarını,
            becerilerini ve en son ne zaman çalıştığını. Öğretmenler sadece kendi sınıflarındaki
            öğrencileri görür. İstediğin zaman Sınıflarım sayfasından sınıftan ayrılabilirsin.
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  const tr = getLang() === "tr";
  const groups = tr ? GROUPS_TR : GROUPS_EN;
  return (
    <InfoPage
      title={tr ? "Sık sorulan sorular" : "Frequently asked questions"}
      intro={
        tr
          ? "CamPath'te çalışmakla ilgili kısa cevaplar. Sorun burada yoksa GitHub'da bize sor."
          : "Short answers about studying on CamPath. If your question is not here, ask us on GitHub."
      }
    >
      {groups.map((group) => (
        <section key={group.title} className="faq-group">
          <h2 className="text-h2">{group.title}</h2>
          {group.items.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>{item.q}</summary>
              <div className="faq-answer">{item.a}</div>
            </details>
          ))}
        </section>
      ))}
      <ContactLine showFaq={false} />
    </InfoPage>
  );
}
