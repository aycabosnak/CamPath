import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection, ContactLine } from "@/components/content/InfoPage";
import { getLang } from "@/lib/i18n/server";

export function generateMetadata(): Metadata {
  return getLang() === "tr"
    ? { title: "Gizlilik metni — CamPath", description: "CamPath neleri, nerede saklıyor, kimler görebiliyor ve nasıl silinir." }
    : { title: "Privacy notice — CamPath", description: "What CamPath stores, where, who can see it, and how to remove it." };
}

const SECTIONS_EN = [
  { id: "summary", label: "In short" },
  { id: "browser", label: "Without an account" },
  { id: "account", label: "With an account" },
  { id: "classes", label: "Classes and teachers" },
  { id: "speech", label: "Listening and speaking" },
  { id: "not-collected", label: "What we do not do" },
  { id: "retention", label: "Keeping and deleting data" },
  { id: "changes", label: "Changes and contact" },
];

const SECTIONS_TR = [
  { id: "summary", label: "Kısaca" },
  { id: "browser", label: "Hesap olmadan" },
  { id: "account", label: "Hesapla" },
  { id: "classes", label: "Sınıflar ve öğretmenler" },
  { id: "speech", label: "Dinleme ve konuşma" },
  { id: "not-collected", label: "Yapmadıklarımız" },
  { id: "retention", label: "Verileri saklama ve silme" },
  { id: "changes", label: "Değişiklikler ve iletişim" },
];

export default function PrivacyPage() {
  return getLang() === "tr" ? <PrivacyTr /> : <PrivacyEn />;
}

function PrivacyTr() {
  return (
    <InfoPage
      title="Gizlilik metni"
      intro="CamPath sadece ilerlemeni kaydetmek için gerekenleri toplar. Bu sayfada hepsi yazıyor."
      updated="6 Aralık 2026"
      sections={SECTIONS_TR}
    >
      <InfoSection id="summary" title="Kısaca">
        <ul>
          <li>CamPath&apos;i hesap açmadan kullanabilirsin. O zaman her şey tarayıcında kalır.</li>
          <li>Hesap açarsan CamPath adını, e-posta adresini ve öğrenme ilerlemeni saklar.</li>
          <li>Reklam, takip çerezi ya da üçüncü taraf analiz aracı yok.</li>
          <li>CamPath sesini hiçbir zaman kaydetmez ya da saklamaz.</li>
        </ul>
      </InfoSection>

      <InfoSection id="browser" title="Hesap olmadan">
        <p>
          CamPath ilerlemeni bu cihazdaki tarayıcının yerel depolama alanına (local storage) kaydeder.
          Bitirdiğin dersler, test ve bitirme testi sonuçları, seviye testi sonucun, becerilerin,
          çalıştığın günler ve alıştırma süren buna dahil.
        </p>
        <p>
          Aynı yerde kullandığın özelliklerin kısa bir kaydı da tutulur (örneğin &ldquo;bir derse
          başladı&rdquo;). Bu kayıt tarayıcında kalır; CamPath&apos;e ya da başka birine gönderilmez.
        </p>
        <p>
          Giriş yapmadığın sürece yerel depolamadaki hiçbir şey cihazından çıkmaz. Tarayıcı
          verilerini silersen bunlar da silinir.
        </p>
      </InfoSection>

      <InfoSection id="account" title="Hesapla">
        <p>Hesap açtığında CamPath şunları saklar:</p>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Veri</th>
              <th scope="col">Neden</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Ad ve e-posta adresi</td>
              <td>Giriş yapabilmen ve katıldığın sınıfların öğretmenlerine adının gösterilmesi için.</td>
            </tr>
            <tr>
              <td>Şifre</td>
              <td>Sadece tek yönlü şifrelenmiş (hash) olarak saklanır. CamPath dahil kimse okuyamaz.</td>
            </tr>
            <tr>
              <td>Şifre yenileme bağlantısı</td>
              <td>&ldquo;Şifremi unuttum&rdquo; dediğinde e-postana gönderilir. Kodu sadece tek yönlü şifrelenmiş olarak, en fazla 1 saat saklanır.</td>
            </tr>
            <tr>
              <td>Hesap türü</td>
              <td>Öğrenci ya da öğretmen; doğru sayfaları göstermek için.</td>
            </tr>
            <tr>
              <td>Öğrenme ilerlemesi</td>
              <td>Yukarıdaki ilerlemenin aynısı; giriş yaptığın her cihazda kullanabilmen için.</td>
            </tr>
            <tr>
              <td>Sınıflar</td>
              <td>Oluşturduğun ya da katıldığın sınıflar ve onlarda verilen ödevler.</td>
            </tr>
          </tbody>
        </table>
        <p>
          Giriş yaptığın sürece tarayıcın, her sayfada tekrar giriş yapmaman için yerel depolamada
          bir giriş anahtarı (token) tutar. Çıkış yapınca silinir.
        </p>
      </InfoSection>

      <InfoSection id="classes" title="Sınıflar ve öğretmenler">
        <p>
          Bir sınıfa katılırsan o sınıfın öğretmeni adını, e-posta adresini, seviye testi sonucunu,
          bitirdiğin dersleri, test sonuçlarını, becerilerini ve en son ne zaman çalıştığını
          görebilir. Öğretmenler sadece kendi sınıflarındaki öğrencileri görür. Sınıftan ayrıldığında
          öğretmen artık ilerlemeni göremez.
        </p>
      </InfoSection>

      <InfoSection id="speech" title="Dinleme ve konuşma">
        <p>Dinleme dersleri kayıtlı ses çalar ya da cihazının yerleşik metin okuma özelliğini kullanır.</p>
        <p>
          Konuşma alıştırması tarayıcının konuşma tanıma özelliğini kullanır. Tarayıcın
          söylediklerini yazıya çevirir, CamPath de bu yazıyı ekrandaki cümleyle karşılaştırır.
          CamPath sesini ya da bu yazıyı almaz, kaydetmez, saklamaz.
        </p>
        <p className="info-note">
          Google Chrome dahil bazı tarayıcılar, sesi yazıya çevirmek için kendi çevrim içi konuşma
          hizmetlerine gönderir. Bu işlem bu metne değil, tarayıcı sağlayıcının gizlilik politikasına
          tabidir. Kullanmak istemezsen konuşma alıştırmalarını atla; CamPath&apos;in geri kalan her
          bölümü onlarsız çalışır.
        </p>
      </InfoSection>

      <InfoSection id="not-collected" title="Yapmadıklarımız">
        <ul>
          <li>Verilerini satmayız ve paylaşmayız.</li>
          <li>Reklam göstermeyiz; reklam ya da takip çerezi kullanmayız.</li>
          <li>Üçüncü taraf analiz araçları kullanmayız. Yazı tipleri CamPath&apos;in kendisinden gelir.</li>
          <li>Yaşını, adresini, telefon numaranı ya da ödeme bilgilerini sormayız.</li>
        </ul>
      </InfoSection>

      <InfoSection id="retention" title="Verileri saklama ve silme">
        <p>
          Hesap verileri hesabın var olduğu sürece saklanır. <Link href="/account">Hesabım</Link>{" "}
          sayfasında şunları yapabilirsin:
        </p>
        <ul>
          <li>adını ya da şifreni değiştirmek;</li>
          <li>hesabında saklanan her şeyin bir kopyasını JSON dosyası olarak indirmek;</li>
          <li>
            hesabını silmek. Bu işlem ilerlemeni, sınıf üyeliklerini ve öğrettiğin sınıfları
            ödevleriyle birlikte kalıcı olarak siler.
          </li>
        </ul>
        <p>
          Tarayıcında kayıtlı ilerlemeyi aynı sayfadan indirebilir ya da silebilirsin. Tarayıcı
          ayarlarından bu sitenin verilerini silmek de aynı işi görür.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Değişiklikler ve iletişim">
        <p>
          CamPath yeni bir şey toplamaya başlarsa önce bu sayfa güncellenir ve üstteki tarih değişir.
          Ayrıca <Link href="/terms">kullanım şartlarına</Link> da bakabilirsin.
        </p>
        <ContactLine />
      </InfoSection>
    </InfoPage>
  );
}

function PrivacyEn() {
  return (
    <InfoPage
      title="Privacy notice"
      intro="CamPath collects only what it needs to save your progress. This page lists all of it."
      updated="6 December 2026"
      sections={SECTIONS_EN}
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
              <td>Password reset link</td>
              <td>Emailed when you use &ldquo;Forgot your password?&rdquo;. Its code is kept only as a one-way hash, for at most 1 hour.</td>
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
