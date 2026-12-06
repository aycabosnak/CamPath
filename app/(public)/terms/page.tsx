import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";
import { getLang } from "@/lib/i18n/server";

export function generateMetadata(): Metadata {
  return getLang() === "tr"
    ? { title: "Kullanım şartları — CamPath", description: "CamPath'i kullanma kuralları." }
    : { title: "Terms of use — CamPath", description: "The rules for using CamPath." };
}

const SECTIONS_EN = [
  { id: "service", label: "The service" },
  { id: "accounts", label: "Your account" },
  { id: "use", label: "Fair use" },
  { id: "teachers", label: "Teachers" },
  { id: "content", label: "Content and code" },
  { id: "exams", label: "Exams and results" },
  { id: "availability", label: "Availability" },
  { id: "changes", label: "Changes and contact" },
];

const SECTIONS_TR = [
  { id: "service", label: "Hizmet" },
  { id: "accounts", label: "Hesabın" },
  { id: "use", label: "Adil kullanım" },
  { id: "teachers", label: "Öğretmenler" },
  { id: "content", label: "İçerik ve kod" },
  { id: "exams", label: "Sınavlar ve sonuçlar" },
  { id: "availability", label: "Erişilebilirlik" },
  { id: "changes", label: "Değişiklikler ve iletişim" },
];

export default function TermsPage() {
  return getLang() === "tr" ? <TermsTr /> : <TermsEn />;
}

function TermsTr() {
  return (
    <InfoPage
      title="Kullanım şartları"
      intro="CamPath'i kullanarak bu şartları kabul etmiş olursun. Kısalar ve okunmak için yazıldılar."
      updated="5 Aralık 2026"
      sections={SECTIONS_TR}
    >
      <InfoSection id="service" title="Hizmet">
        <p>
          CamPath; dersler, alıştırmalar, testler ve sınıf araçları sunan ücretsiz bir İngilizce
          öğrenme sitesidir. Bağımsız bir projedir; Cambridge University Press &amp; Assessment ile
          bağlantılı değildir ve onun tarafından desteklenmez.
        </p>
      </InfoSection>

      <InfoSection id="accounts" title="Hesabın">
        <ul>
          <li>Çalışmak için hesap gerekmez. İlerlemeni eşitlemek ya da sınıfları kullanmak için gerekir.</li>
          <li>Gerçek bir e-posta adresi ver, şifreni kimseyle paylaşma ve hesabını başkasına kullandırma.</li>
          <li>Hesabında olanlardan sen sorumlusun.</li>
          <li>16 yaşından küçüksen hesap açmadan önce anne-babana, velin ya da öğretmenine danış.</li>
        </ul>
      </InfoSection>

      <InfoSection id="use" title="Adil kullanım">
        <p>Lütfen şunları yapma:</p>
        <ul>
          <li>başkalarının hesaplarına ya da verilerine erişmeye çalışmak;</li>
          <li>hizmeti bozmak, örneğin otomatik isteklerle ya da saldırılarla;</li>
          <li>sınıf adlarını ya da ödevleri kırıcı veya yasa dışı içerik paylaşmak için kullanmak.</li>
        </ul>
        <p>Bu kurallara uymayan hesaplar askıya alınabilir ya da silinebilir.</p>
      </InfoSection>

      <InfoSection id="teachers" title="Öğretmenler">
        <p>
          Sınıf açan öğretmenler, <Link href="/privacy#classes">gizlilik metninde</Link> anlatıldığı
          gibi sınıfa katılan öğrencilerin ilerlemesini görebilir. Bu bilgileri sadece o öğrencilerin
          öğrenmesine destek olmak için kullan ve okulunun öğrenci verileriyle ilgili kurallarına uy.
        </p>
      </InfoSection>

      <InfoSection id="content" title="İçerik ve kod">
        <p>
          CamPath&apos;in kaynak kodu MIT lisansıyla{" "}
          <a href="https://github.com/aycabosnak/CamPath" target="_blank" rel="noreferrer">GitHub</a>
          &apos;da yayımlanıyor. Dersleri ve testleri kendi çalışman için ve kendi sınıflarınla
          kullanabilirsin.
        </p>
        <p>
          &ldquo;Cambridge&rdquo; ve sınav adları sahiplerinin ticari markalarıdır; burada sadece
          sınavları tanıtmak için kullanılır.
        </p>
      </InfoSection>

      <InfoSection id="exams" title="Sınavlar ve sonuçlar">
        <p>
          CamPath testleri Cambridge sınavlarının tarzında alıştırmalardır. Resmi sınav değildirler
          ve bir CamPath sonucu herhangi bir sınavdaki sonucunu tahmin etmez ya da garanti etmez.
          Kayıt olmadan önce sınav bilgilerini Cambridge&apos;e ya da sınav merkezine sor.
        </p>
      </InfoSection>

      <InfoSection id="availability" title="Erişilebilirlik">
        <p>
          CamPath olduğu gibi, herhangi bir garanti olmadan sunulur. Siteyi çalışır ve ilerlemeni
          güvende tutmaya çalışıyoruz ama her zaman erişilebilir ya da hatasız olacağına söz
          veremeyiz. Sadece tarayıcında kayıtlı ilerleme, tarayıcı verileri silinirse kaybolabilir.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Değişiklikler ve iletişim">
        <p>Bu şartlar değişirse bu sayfa güncellenir ve üstteki tarih değişir.</p>
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}

function TermsEn() {
  return (
    <InfoPage
      title="Terms of use"
      intro="By using CamPath you agree to these terms. They are short, and written to be read."
      updated="5 December 2026"
      sections={SECTIONS_EN}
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
