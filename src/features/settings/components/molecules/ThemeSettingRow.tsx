import React from "react";
import { StyleSheet } from "react-native";
import { I18n } from "src/locales";
import type { colorTheme } from "src/theme";
import type { ThemeMode } from "src/types";
import {
  GridItemWrapperInner,
  GridItemWrapperRow,
  SubTitle,
  Switch,
  Title2,
} from "src/shared/ui";

export interface ThemeSettingRowProps {
  theme: ThemeMode;
  colors: colorTheme;
  onToggleTheme: () => void;
}

export const ThemeSettingRow = ({
  theme,
  colors,
  onToggleTheme,
}: ThemeSettingRowProps) => (
  <>
    <GridItemWrapperRow height={40} style={styles.sectionFirst}>
      <GridItemWrapperInner width="100%">
        <Title2 color={colors.text}>{I18n.t("theme")}</Title2>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
    <GridItemWrapperRow height={50}>
      <GridItemWrapperInner width="50%">
        <SubTitle color={colors.text}>
          {theme === "dark" ? I18n.t("darkTheme") : I18n.t("lightTheme")}
        </SubTitle>
      </GridItemWrapperInner>
      <GridItemWrapperInner width="50%">
        <Switch
          value={colors.theme === "dark"}
          label={{ on: "", off: "" }}
          onValueChange={onToggleTheme}
        />
      </GridItemWrapperInner>
    </GridItemWrapperRow>
  </>
);

const styles = StyleSheet.create({
  sectionFirst: {
    marginTop: 8,
  },
});
