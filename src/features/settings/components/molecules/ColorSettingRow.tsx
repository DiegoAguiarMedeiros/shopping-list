import React from "react";
import { StyleSheet } from "react-native";
import { I18n } from "src/locales";
import type { ColorList, colorTheme } from "src/theme";
import {
  ColorPicker,
  GridItemWrapperInner,
  GridItemWrapperRow,
  Title2,
} from "src/shared/ui";

export interface ColorSettingRowProps {
  accentColor: ColorList;
  colors: colorTheme;
  onChangeColor: (color: ColorList) => void;
}

export const ColorSettingRow = ({
  accentColor,
  colors,
  onChangeColor,
}: ColorSettingRowProps) => (
  <>
    <GridItemWrapperRow height={40} style={styles.section}>
      <GridItemWrapperInner width="100%">
        <Title2 color={colors.text}>{I18n.t("colors")}</Title2>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
    <GridItemWrapperRow height={60}>
      <GridItemWrapperInner width="65%">
        <ColorPicker
          value={accentColor}
          onChange={onChangeColor}
          background={colors.backgroundBottomSheet}
          primary={colors.primary}
          onPrimary={colors.onPrimary}
          buttonText={I18n.t("chooseColor")}
          doneText={I18n.t("done")}
        />
      </GridItemWrapperInner>
    </GridItemWrapperRow>
  </>
);

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
  },
});
