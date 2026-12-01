import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { formatMoney } from "src/shared/utils";
import { Text } from "src/shared/ui";

export interface LastPricesBadgesProps {
  lastPrices: string[];
}

export const LastPricesBadges = ({ lastPrices }: LastPricesBadgesProps) => {
  const { ConfigRepository } = useStores();

  return (
    <View style={styles.container}>
      <Text
        color={ConfigRepository.color.textSecondary}
        style={{ fontSize: 12 }}
      >
        {I18n.t("latestPrices")}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {lastPrices.map((price, index) => (
          <View key={`${price}-${index}`} style={styles.buttonContainer}>
            <View
              style={[
                styles.badge,
                {
                  borderColor:
                    ConfigRepository.color.itemProductListLastPriceButtonBorder,
                },
              ]}
            >
              <Text color={ConfigRepository.color.text} style={{ fontSize: 12 }}>
                {ConfigRepository.currency} {formatMoney(Number(price))}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  scrollView: {
    width: "100%",
  },
  scrollContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
  },
  buttonContainer: {
    paddingRight: 6,
  },
  badge: {
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
});

export default LastPricesBadges;
