"use client";

import { useI18n } from "@/lib/i18n/client";
import { LANGS } from "@/lib/i18n/config";
import { cn } from "@/components/lib/cn";

/** TR / EN toggle. The current language is marked with aria-pressed. */
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t.langSwitch.label}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          aria-label={t.langSwitch[code]}
          className={cn("lang-switch-btn", lang === code && "is-on")}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
