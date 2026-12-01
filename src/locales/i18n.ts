import I18n from "i18n-js";
import { storageMMKV } from "src/shared/services/storage";
import type { LanguageType } from "src/types";
import en from "./en";
import ptBR from "./pt-BR";
import es from "./es";

const LANG_STORAGE_KEY = "SLSHOPPINGLANG";

I18n.fallbacks = true;
I18n.translations = {
  en,
  pt: ptBR,
  "pt-br": ptBR,
  es,
};

export const getStoredLanguage = (): LanguageType => {
  const stored = storageMMKV.get(LANG_STORAGE_KEY);
  if (stored === "en" || stored === "pt" || stored === "es") {
    return stored;
  }
  if (stored === "pt-br") {
    return "pt";
  }
  return "pt";
};

export const initializeI18n = (): LanguageType => {
  const lang = getStoredLanguage();
  I18n.defaultLocale = lang;
  I18n.locale = lang;
  return lang;
};

initializeI18n();

export { I18n };
export default I18n;
