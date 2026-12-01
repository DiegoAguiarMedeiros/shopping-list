import { useCallback } from "react";
import { I18n } from "src/locales";
import { CURRENCY_OPTIONS, type ColorList } from "src/theme";
import { useStores } from "src/context/StoreContext";
import type { LanguageType } from "src/types";

export const useSettings = () => {
  const { ConfigRepository } = useStores();

  const toggleTheme = useCallback(() => {
    ConfigRepository.setTheme(
      ConfigRepository.color.theme === "light" ? "dark" : "light"
    );
  }, [ConfigRepository]);

  const changeLanguage = useCallback(
    (lang: LanguageType) => {
      ConfigRepository.setLang(lang);
    },
    [ConfigRepository]
  );

  const changeCurrency = useCallback(
    (currency: string) => {
      ConfigRepository.setCurrency(currency);
    },
    [ConfigRepository]
  );

  const changeAccentColor = useCallback(
    (colors: ColorList) => {
      ConfigRepository.setColors(colors);
    },
    [ConfigRepository]
  );

  const currencyItems = CURRENCY_OPTIONS.map((currency) => ({
    ...currency,
    name: I18n.t(currency.name),
  }));

  return {
    theme: ConfigRepository.theme,
    lang: ConfigRepository.lang as LanguageType,
    currency: ConfigRepository.currency,
    accentColor: ConfigRepository.colors,
    colors: ConfigRepository.color,
    currencyItems,
    toggleTheme,
    changeLanguage,
    changeCurrency,
    changeAccentColor,
  };
};
