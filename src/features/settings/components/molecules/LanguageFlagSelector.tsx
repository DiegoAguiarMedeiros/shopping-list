import React from "react";
import { Image, StyleSheet, TouchableHighlight } from "react-native";
import { I18n } from "src/locales";
import type { colorTheme } from "src/theme";
import type { LanguageType } from "src/types";
import { GridItemWrapperInner, GridItemWrapperRow, Title2 } from "src/shared/ui";

const FLAGS: Record<LanguageType, ReturnType<typeof require>> = {
  pt: require("../../../../../assets/images/flags/pt.png"),
  en: require("../../../../../assets/images/flags/en.png"),
  es: require("../../../../../assets/images/flags/es.png"),
};

const LANGUAGES: Array<{ id: number; lang: LanguageType }> = [
  { id: 1, lang: "pt" },
  { id: 2, lang: "en" },
  { id: 3, lang: "es" },
];

export interface LanguageFlagSelectorProps {
  selectedLang: LanguageType;
  colors: colorTheme;
  onSelectLanguage: (lang: LanguageType) => void;
}

export const LanguageFlagSelector = ({
  selectedLang,
  colors,
  onSelectLanguage,
}: LanguageFlagSelectorProps) => (
  <>
    <GridItemWrapperRow height={60}>
      <GridItemWrapperInner width="100%">
        <Title2 color={colors.text}>{I18n.t("language")}</Title2>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
    <GridItemWrapperRow height={60}>
      {LANGUAGES.map((item) => (
        <GridItemWrapperInner width="33%" key={`${item.id}-${item.lang}`}>
          <TouchableHighlight
            style={styles.langTouch}
            onPress={() => onSelectLanguage(item.lang)}
            underlayColor="transparent"
          >
            <Image
              source={FLAGS[item.lang]}
              style={
                selectedLang === item.lang
                  ? styles.slideImageSelected
                  : styles.slideImage
              }
            />
          </TouchableHighlight>
        </GridItemWrapperInner>
      ))}
    </GridItemWrapperRow>
  </>
);

const styles = StyleSheet.create({
  langTouch: {
    padding: 5,
    backgroundColor: "transparent",
  },
  slideImage: {
    width: 40,
    height: 30,
  },
  slideImageSelected: {
    width: 52,
    height: 39,
  },
});
