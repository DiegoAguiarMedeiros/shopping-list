import React from "react";
import { observer } from "mobx-react-lite";
import { useSettings } from "../hooks";
import { SettingsView } from "./SettingsView";

export const SettingsPage = observer(() => {
  const {
    theme,
    lang,
    currency,
    accentColor,
    colors,
    currencyItems,
    toggleTheme,
    changeAccentColor,
    changeLanguage,
    changeCurrency,
  } = useSettings();

  return (
    <SettingsView
      theme={theme}
      lang={lang}
      currency={currency}
      accentColor={accentColor}
      colors={colors}
      currencyItems={currencyItems}
      onToggleTheme={toggleTheme}
      onChangeColor={changeAccentColor}
      onChangeLanguage={changeLanguage}
      onChangeCurrency={changeCurrency}
    />
  );
});

export default SettingsPage;
