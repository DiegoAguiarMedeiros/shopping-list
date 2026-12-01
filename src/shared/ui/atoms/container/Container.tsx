import React from "react";
import {
  type DimensionValue,
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

export type FlexJustify =
  | "flex-start"
  | "flex-end"
  | "center"
  | "space-between"
  | "space-around"
  | "space-evenly";

export type FlexAlign =
  | "flex-start"
  | "flex-end"
  | "center"
  | "stretch"
  | "baseline";

export interface ContainerProps extends ViewProps {
  children: React.ReactNode;
  background?: string;
  height?: DimensionValue;
  noPadding?: boolean;
  elevation?: boolean;
  justify?: FlexJustify;
  align?: FlexAlign;
}

export const Container: React.FC<ContainerProps> = ({
  background,
  children,
  noPadding,
  height,
  elevation,
  justify,
  align,
  ...rest
}) => (
  <View
    style={[
      styles.container,
      background && { backgroundColor: background },
      noPadding ? { padding: 0 } : { padding: 10 },
      height !== undefined ? { height } : { height: "100%" },
      justify !== undefined
        ? { justifyContent: justify }
        : { justifyContent: "center" },
      align !== undefined ? { alignItems: align } : { alignItems: "center" },
      elevation && {
        elevation: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      rest.style,
    ]}
  >
    {children}
  </View>
);

export interface ContainerInnerProps {
  children: React.ReactNode;
  background?: string;
  justify?: FlexJustify;
  height?: DimensionValue;
  align?: FlexAlign;
}

export const ContainerInner: React.FC<ContainerInnerProps> = ({
  background,
  children,
  justify,
  height,
  align,
}) => (
  <View
    style={[
      styles.inner,
      background && { backgroundColor: background },
      height !== undefined ? { height } : { height: "100%" },
      justify !== undefined
        ? { justifyContent: justify }
        : { justifyContent: "flex-start" },
      align ? { alignItems: align } : { alignItems: "center" },
    ]}
  >
    {children}
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  inner: {
    width: "100%",
    flex: 1,
  },
});
