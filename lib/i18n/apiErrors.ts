/**
 * lib/i18n/apiErrors.ts
 *
 * The API answers in English. Known messages are shown in Turkish when
 * the interface is Turkish; anything unknown falls back to the API's
 * own text, and network or server failures get the general message.
 */
import { ApiError } from "@/lib/api-client";
import type { Lang } from "./config";

const TR: Record<string, string> = {
  "Email or password is incorrect.": "E-posta ya da şifre yanlış.",
  "An account with this email already exists.": "Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.",
  "Email is required.": "E-posta gerekli.",
  "Enter a valid email address.": "Geçerli bir e-posta adresi yaz.",
  "Password is required.": "Şifre gerekli.",
  "Password must be at least 8 characters.": "Şifre en az 8 karakter olmalı.",
  "Password must be at most 128 characters.": "Şifre en fazla 128 karakter olabilir.",
  "Name is required.": "Adın gerekli.",
  "Name must be at most 60 characters.": "Ad en fazla 60 karakter olabilir.",
  "Your current password is incorrect.": "Şu anki şifren yanlış.",
  "Choose a password different from your current one.": "Şu anki şifrenden farklı bir şifre seç.",
  "Your password is incorrect.": "Şifren yanlış.",
  "Enter a new password.": "Yeni bir şifre yaz.",
  "Enter your current password.": "Şu anki şifreni yaz.",
  "Enter your password to confirm.": "Onaylamak için şifreni yaz.",
  "Class name is required.": "Sınıf adı gerekli.",
  "Class name must be at most 80 characters.": "Sınıf adı en fazla 80 karakter olabilir.",
  "Enter the class code.": "Sınıf kodunu yaz.",
  "No class has that code. Check it with your teacher.": "Bu kodla bir sınıf yok. Kodu öğretmenine sor.",
  "This is your own class — share the code with your students instead.": "Bu senin kendi sınıfın. Kodu öğrencilerinle paylaş.",
  "This reset link is invalid or has expired.": "Bu bağlantı geçersiz ya da süresi dolmuş. Yeni bir bağlantı iste.",
  "The reset link is missing its code.": "Bağlantının kodu eksik. E-postadaki bağlantıyı tekrar aç.",
  "Too many attempts. Please wait a minute and try again.": "Çok fazla deneme yapıldı. Bir dakika bekleyip tekrar dene.",
};

/** Text for an error from the API (or the network), in the interface language. */
export function apiErrorText(err: unknown, lang: Lang, serverDown: string, fallback?: string): string {
  if (err instanceof ApiError) {
    if (err.status >= 500) return serverDown;
    return lang === "tr" ? TR[err.message] ?? fallback ?? err.message : err.message;
  }
  if (err instanceof Error && err.name !== "TypeError" && err.message) {
    return lang === "tr" ? TR[err.message] ?? fallback ?? err.message : err.message;
  }
  return fallback ?? serverDown;
}
