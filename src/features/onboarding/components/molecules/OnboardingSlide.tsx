import React from "react";
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  StyleSheet,
  Text as RNText,
  TouchableOpacity,
  View,
} from "react-native";
import type { colorTheme } from "src/theme";
import { Title } from "src/shared/ui";

export interface OnboardingSlideItem {
  key: string;
  title: React.ReactNode;
  text: React.ReactNode;
  image: ImageSourcePropType;
  showSeedButton?: boolean;
}

export interface OnboardingSlideProps {
  item: OnboardingSlideItem;
  colors: colorTheme;
  seeding: boolean;
  onSeedDefaultData: () => void;
}

export const OnboardingSlide = ({
  item,
  colors,
  seeding,
  onSeedDefaultData,
}: OnboardingSlideProps) => (
  <View
    style={[styles.container, { backgroundColor: colors.backgroundPrimary }]}
  >
    <View
      style={[
        styles.slideContainer,
        { backgroundColor: colors.backgroundPrimary },
      ]}
    >
      <View style={styles.slideContainerInnerTitle}>
        <RNText style={[styles.slideTitle, { color: colors.text }]}>
          {item.title}
        </RNText>
      </View>
      <View style={styles.slideContainerInnerImage}>
        <Image
          source={item.image}
          style={styles.slideImage}
          resizeMode="contain"
        />
      </View>
      <View style={styles.slideContainerInnerText}>
        <RNText style={[styles.slideText, { color: colors.text }]}>
          {item.text}
        </RNText>
        {item.showSeedButton && (
          <TouchableOpacity
            onPress={onSeedDefaultData}
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            disabled={seeding}
          >
            {seeding ? (
              <ActivityIndicator color={colors.textSecondary} />
            ) : (
              <Title color={colors.white}>Adicionar itens padrão</Title>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },
  slideContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  slideContainerInnerTitle: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  slideTitle: {
    fontSize: 32,
    fontWeight: "bold",
    marginHorizontal: 24,
    textAlign: "center",
  },
  slideContainerInnerImage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  slideContainerInnerText: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  slideText: {
    fontSize: 16,
    marginTop: 16,
    marginHorizontal: 32,
    textAlign: "center",
  },
  slideImage: {
    width: 200,
    height: 200,
  },
  addButton: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    marginTop: 24,
    minHeight: 48,
    paddingHorizontal: 20,
  },
});
