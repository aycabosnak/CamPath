import type { Lang } from "../config";
import { en, type Dictionary } from "./en";
import { tr } from "./tr";

const DICTIONARIES: Record<Lang, Dictionary> = { en, tr };

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

export type { Dictionary };
