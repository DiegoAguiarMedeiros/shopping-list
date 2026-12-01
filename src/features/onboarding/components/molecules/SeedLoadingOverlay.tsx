import React from "react";
import { ActivityIndicator, StyleSheet, Text as RNText, View } from "react-native";
import type { colorTheme } from "src/theme";
import type { SeedFeedback } from "../../hooks";

export interface SeedLoadingOverlayProps {
  visible: boolean;
  feedback: SeedFeedback;
  colors: colorTheme;
}

export const SeedLoadingOverlay = ({
  visible,
  feedback,
  colors,
}: SeedLoadingOverlayProps) => {
  if (!visible) return null;

  return (
    <View
      style={[
        styles.loadingOverlay,
        { backgroundColor: colors.backgroundPrimary },
      ]}
    >
      {!feedback && <ActivityIndicator size="large" color={colors.info} />}
      <RNText style={[styles.loadingMessage, { color: colors.text }]}>
        {feedback?.message ?? "Adicionando itens padrão..."}
      </RNText>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingOverlay: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    left: 0,
    opacity: 0.96,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 10,
  },
  loadingMessage: {
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
});
