import React from "react";
import type { ColorList, colorTheme } from "src/theme";
import type { CurrencyOption, LanguageType, ThemeMode } from "src/types";
import { Container, ContainerInner } from "src/shared/ui";
import {
  ColorSettingRow,
  CurrencySettingRow,
  LanguageFlagSelector,
  ThemeSettingRow,
} from "../molecules";

export interface SettingsDisplayProps {
  theme: ThemeMode;
  lang: LanguageType;
  currency: string;
  accentColor: ColorList;
  colors: colorTheme;
  currencyItems: CurrencyOption[];
  onToggleTheme: () => void;
  onChangeColor: (color: ColorList) => void;
  onChangeLanguage: (lang: LanguageType) => void;
  onChangeCurrency: (currency: string) => void;
}

export const SettingsDisplay = ({
  theme,
  lang,
  currency,
  accentColor,
  colors,
  currencyItems,
  onToggleTheme,
  onChangeColor,
  onChangeLanguage,
  onChangeCurrency,
}: SettingsDisplayProps) => (
  <Container background={colors.backgroundPrimary}>
    <ContainerInner background={colors.backgroundPrimary}>
      <ThemeSettingRow
        theme={theme}
        colors={colors}
        onToggleTheme={onToggleTheme}
      />
      <ColorSettingRow
        accentColor={accentColor}
        colors={colors}
        onChangeColor={onChangeColor}
      />
      <LanguageFlagSelector
        selectedLang={lang}
        colors={colors}
        onSelectLanguage={onChangeLanguage}
      />
      <CurrencySettingRow
        currency={currency}
        currencyItems={currencyItems}
        colors={colors}
        onSelectCurrency={onChangeCurrency}
      />
    </ContainerInner>
  </Container>
);
