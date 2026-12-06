import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";
import { getLang } from "@/lib/i18n/server";

export function generateMetadata(): Metadata {
  return getLang() === "tr"
    ? { title: "CamPath hakkında", description: "CamPath neden var, nasıl öğretir ve kim yapıyor." }
    : { title: "About CamPath", description: "Why CamPath exists, how it teaches, and who builds it." };
}

export default function AboutPage() {
  return getLang() === "tr" ? <AboutTr /> : <AboutEn />;
}

function AboutTr() {
  return (
    <InfoPage
      title="CamPath hakkında"
      intro="CamPath ücretsiz, seviyelere göre ilerleyen bir İngilizce kursu. Nerede olduğunu bulmana, o seviyenin gerektirdiklerine çalışmana ve ne kadar yol aldığını dürüstçe görmene yardım eder."
    >
      <InfoSection id="why" title="Neden var">
        <p>
          Cambridge İngilizce sınavlarına hazırlanan pek çok öğrenci çok çalışıyor ama hangi
          seviyede olduğunu ya da sırada neye çalışması gerektiğini bilmiyor. Ders kitapları
          konudan konuya atlıyor, uygulamalar ise öğrenmeyi değil uygulamayı açmayı ödüllendiriyor.
        </p>
        <p>
          CamPath seviyeleri A1&apos;den C1&apos;e sıraya koyar ve her birine aynı yapıyı verir:
          altı beceride dersler, prova için bir deneme testi ve seviyenin oturup oturmadığını
          gösteren bir bitirme testi.
        </p>
      </InfoSection>

      <InfoSection id="how" title="Nasıl öğretir">
        <ul>
          <li>
            <strong>Önce konu.</strong> Her ders, senden kullanmanı istemeden önce konuyu örneklerle
            anlatır.
          </li>
          <li>
            <strong>Hiçbir şey kilitli değil.</strong> İstediğin seviyeyi, dersi ya da testi
            açabilirsin. Önerilen sıra bir yol göstericidir, engel değil.
          </li>
          <li>
            <strong>Puan ya da seri yok.</strong> Kaydında biten dersler, test sonuçları ve
            becerilerin görünür. Bunlar bir puandan çok daha fazlasını anlatır.
          </li>
          <li>
            <strong>Dürüst testler.</strong> Her test sorusunun yazılı bir açıklaması var, böylece
            yanlış bir cevap da sana bir şey öğretir.
          </li>
        </ul>
      </InfoSection>

      <InfoSection id="teachers" title="Öğretmenler için">
        <p>
          Öğretmenler bir sınıf açıp altı karakterlik bir katılım kodu paylaşabilir ve her
          öğrencinin derslerini, testlerini ve becerilerini tek bir tabloda görebilir. Öğrenciler
          işi bitirdiğinde ödevler kendiliğinden tamamlandı olarak işaretlenir.
        </p>
        <p>
          <Link href="/teacher/classes">Sınıf oluştur</Link>
        </p>
      </InfoSection>

      <InfoSection id="who" title="Kim yapıyor">
        <p>
          CamPath&apos;i İstanbul Bilgi Üniversitesi Bilgisayar Mühendisliği öğrencisi Ayça Boşnak
          tasarlıyor ve geliştiriyor. Arayüz Next.js ve TypeScript ile, API ise ASP.NET Core ile
          yazıldı. Kaynak kodu{" "}
          <a href="https://github.com/aycabosnak/CamPath" target="_blank" rel="noreferrer">GitHub</a>
          &apos;da açık.
        </p>
        <p className="info-note">
          CamPath bağımsız bir projedir. Cambridge University Press &amp; Assessment ile bağlantılı
          değildir ve onun tarafından desteklenmez. Testleri Cambridge sınavlarının tarzındadır ama
          resmi sınav kağıtları değildir. CamPath seviyelerinin gerçek sınavlarla nasıl eşleştiğini
          görmek için <Link href="/exams">Cambridge sınavları</Link> sayfasına bak.
        </p>
      </InfoSection>

      <InfoSection id="contact" title="İletişim">
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}

function AboutEn() {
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
