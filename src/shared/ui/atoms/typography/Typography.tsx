import React from "react";
import {
  Text as RNText,
  type StyleProp,
  StyleSheet,
  type TextStyle,
} from "react-native";

export interface TypographyProps {
  children: React.ReactNode;
  color: string;
  align?: "auto" | "left" | "right" | "center" | "justify";
  style?: StyleProp<TextStyle>;
}

export const Title: React.FC<TypographyProps> = ({
  children,
  color,
  align,
  style,
}) => (
  <RNText style={[styles.title, { color, textAlign: align }, style]}>
    {children}
  </RNText>
);

export const Title2: React.FC<TypographyProps> = ({
  children,
  color,
  align,
  style,
}) => (
  <RNText style={[styles.title2, { color, textAlign: align }, style]}>
    {children}
  </RNText>
);

export const SubTitle: React.FC<TypographyProps> = ({
  children,
  color,
  align,
  style,
}) => (
  <RNText style={[styles.subTitle, { color, textAlign: align }, style]}>
    {children}
  </RNText>
);

export const Text: React.FC<TypographyProps> = ({
  children,
  color,
  align,
  style,
}) => (
  <RNText style={[styles.text, { color, textAlign: align }, style]}>
    {children}
  </RNText>
);

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    width: "100%",
    fontWeight: "800",
  },
  title2: {
    fontSize: 18,
    width: "100%",
    fontWeight: "500",
  },
  subTitle: {
    fontSize: 16,
    width: "100%",
  },
  text: {
    fontSize: 14,
  },
});
