import React from "react";
import {
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  TouchableHighlight,
  View,
  type ViewStyle,
} from "react-native";
import { useStores } from "src/context/StoreContext";
import type { FlexAlign, FlexJustify } from "../container";

export interface GridItemInnerProps {
  background?: string;
  borderColor?: string;
  underlayColor?: string;
  children: React.ReactNode;
  height?: DimensionValue;
  row?: boolean;
  noMargin?: boolean;
  noPadding?: boolean;
  onPress?: () => void;
  elevation?: boolean;
  justify?: FlexJustify;
  align?: FlexAlign;
  style?: StyleProp<ViewStyle>;
}

export const GridItemInner = ({
  background,
  borderColor,
  underlayColor,
  children,
  height,
  row,
  noPadding,
  noMargin,
  onPress,
  elevation,
  justify,
  align,
  style,
}: GridItemInnerProps) => {
  const { ConfigRepository } = useStores();

  return (
    <TouchableHighlight
      style={[
        styles.item,
        elevation ? { elevation: 3 } : { elevation: 0 },
        background
          ? { backgroundColor: background }
          : { backgroundColor: "transparent" },
        borderColor
          ? { borderColor, borderWidth: 1, borderStyle: "solid" }
          : { borderColor: "transparent" },
        height !== undefined ? { height } : { height: "100%" },
        row ? { flexDirection: "row" } : { flexDirection: "column" },
        noPadding ? { padding: 0 } : { padding: 10 },
        noMargin ? { margin: 0 } : { margin: 5 },
        justify ? { justifyContent: justify } : { justifyContent: "center" },
        align ? { alignItems: align } : { alignItems: "center" },
        style,
      ]}
      underlayColor={
        underlayColor ?? ConfigRepository.color.itemListBackgroundUnderlay
      }
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={row ? styles.rowDir : styles.colDir}>{children}</View>
    </TouchableHighlight>
  );
};

export interface GridItemWrapperRowProps {
  children: React.ReactNode;
  height?: DimensionValue;
  maxHeight?: DimensionValue;
  justify?: FlexJustify;
  align?: FlexAlign;
  style?: StyleProp<ViewStyle>;
}

export const GridItemWrapperRow = ({
  children,
  height,
  maxHeight,
  justify,
  align,
  style,
}: GridItemWrapperRowProps) => (
  <View
    style={[
      styles.wrapperRow,
      height !== undefined
        ? { height, flexGrow: 0, flexShrink: 0, flexBasis: "auto" }
        : { flex: 1 },
      maxHeight ? { maxHeight } : { maxHeight: "100%" },
      justify ? { justifyContent: justify } : { justifyContent: "center" },
      align ? { alignItems: align } : { alignItems: "center" },
      style,
    ]}
  >
    {children}
  </View>
);

export interface GridItemWrapperColProps {
  children: React.ReactNode;
  width: DimensionValue;
  height?: DimensionValue;
  justify?: FlexJustify;
  align?: FlexAlign;
  style?: StyleProp<ViewStyle>;
}

export const GridItemWrapperCol = ({
  children,
  width,
  height,
  justify,
  align,
  style,
}: GridItemWrapperColProps) => (
  <View
    style={[
      styles.wrapperCol,
      width ? { width } : { width: "100%" },
      height ? { height } : { height: "100%" },
      justify ? { justifyContent: justify } : { justifyContent: "center" },
      align ? { alignItems: align } : { alignItems: "center" },
      style,
    ]}
  >
    {children}
  </View>
);

export interface GridItemWrapperInnerProps {
  children: React.ReactNode;
  width?: DimensionValue;
  height?: DimensionValue;
  justify?: FlexJustify;
  align?: FlexAlign;
  style?: StyleProp<ViewStyle>;
}

export const GridItemWrapperInner = ({
  children,
  width,
  height,
  justify,
  align,
  style,
}: GridItemWrapperInnerProps) => (
  <View
    style={[
      width ? { width } : { width: "100%" },
      height ? { height } : { height: "100%" },
      justify ? { justifyContent: justify } : { justifyContent: "center" },
      align ? { alignItems: align } : { alignItems: "center" },
      style,
    ]}
  >
    {children}
  </View>
);

export const GridItemNoSwipeable: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <View style={styles.noSwipeable}>{children}</View>;

const styles = StyleSheet.create({
  wrapperRow: {
    width: "100%",
    flexDirection: "row",
    margin: 0,
    padding: 0,
  },
  wrapperCol: {
    flexDirection: "column",
  },
  item: {
    borderRadius: 15,
  },
  rowDir: {
    flexDirection: "row",
  },
  colDir: {
    flexDirection: "column",
  },
  noSwipeable: {
    width: "100%",
    padding: 1,
  },
});
