import type { ColorList, colorTheme } from "src/theme";
import type { IMMKVStorage, IToast } from "src/shared/services";
import type { LanguageType, ThemeMode } from "src/types";

export interface IConfigRepository {
  theme: ThemeMode;
  lang: LanguageType;
  currency: string;
  colors: ColorList;
  color: colorTheme;
  storageMMKV: IMMKVStorage;
  toast: IToast;
  firstLoad(): void;
  setTheme(theme: ThemeMode): void;
  setLang(lang: LanguageType): void;
  setCurrency(currency: string): void;
  setColors(colors: string): void;
  addItemsToStorage(items: string, key: string): void;
}
