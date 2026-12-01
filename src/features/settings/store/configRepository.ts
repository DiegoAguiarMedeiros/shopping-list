import { action, makeAutoObservable } from "mobx";
import { I18n, getStoredLanguage } from "src/locales";
import {
  type ColorList,
  type colorTheme,
  DEFAULT_ACCENT_COLOR,
  getColorTheme,
  normalizeHexColor,
} from "src/theme";
import {
  type IMMKVStorage,
  type IToast,
  storageMMKV,
  toastService,
} from "src/shared/services";
import type { LanguageType, ThemeMode } from "src/types";
import type { IConfigRepository } from "./IConfigRepository";

const COLOR_STORAGE_KEY = "SLSHOPPINGCOLOR";
const THEME_STORAGE_KEY = "SLSHOPPINGTHEME";
const LANG_STORAGE_KEY = "SLSHOPPINGLANG";
const CURRENCY_STORAGE_KEY = "SLSHOPPINGCURRENCY";

class ConfigRepository implements IConfigRepository {
  theme: ThemeMode = "light";
  lang: LanguageType = "pt";
  currency: string = "R$";
  colors: ColorList = DEFAULT_ACCENT_COLOR;
  color: colorTheme;
  storageMMKV: IMMKVStorage;
  toast: IToast;

  constructor(storage: IMMKVStorage, toast: IToast) {
    this.toast = toast;
    this.storageMMKV = storage;
    makeAutoObservable(this, {
      setTheme: action.bound,
      setLang: action.bound,
      setCurrency: action.bound,
      setColors: action.bound,
      setColor: action.bound,
    });
    this.color = getColorTheme(this.colors, this.theme);
  }

  firstLoad(): void {
    try {
      const storedTheme = this.storageMMKV.get(THEME_STORAGE_KEY);
      this.setTheme(storedTheme === "dark" ? "dark" : "light");

      const storedLang = getStoredLanguage();
      this.setLang(storedLang);

      const storedCurrency = this.storageMMKV.get(CURRENCY_STORAGE_KEY);
      this.setCurrency(storedCurrency || "R$");

      const storedColors = this.storageMMKV.get(COLOR_STORAGE_KEY);
      this.setColors(storedColors || DEFAULT_ACCENT_COLOR);
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  }

  addItemsToStorage(items: string, key: string): void {
    try {
      this.storageMMKV.set(key, items);
    } catch (error) {
      console.error("Failed to persist setting:", error);
    }
  }

  setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.setColor(getColorTheme(this.colors, theme));
    this.addItemsToStorage(theme, THEME_STORAGE_KEY);
  }

  setLang(lang: LanguageType): void {
    this.lang = lang;
    this.addItemsToStorage(lang, LANG_STORAGE_KEY);
    I18n.locale = lang;
  }

  setCurrency(currency: string): void {
    this.currency = currency;
    this.addItemsToStorage(currency, CURRENCY_STORAGE_KEY);
  }

  setColors(colors: string): void {
    const normalizedColor = normalizeHexColor(colors);
    if (!normalizedColor) return;
    this.colors = normalizedColor;
    this.setColor(getColorTheme(normalizedColor, this.theme));
    this.addItemsToStorage(normalizedColor, COLOR_STORAGE_KEY);
  }

  setColor(color: colorTheme): void {
    this.color = color;
  }
}

export const configRepository = new ConfigRepository(storageMMKV, toastService);
export default configRepository;
