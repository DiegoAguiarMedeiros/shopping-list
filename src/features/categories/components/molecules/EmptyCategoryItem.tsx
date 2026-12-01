import React from "react";
import { StyleSheet, View } from "react-native";
import { I18n } from "src/locales";
import { Text } from "src/shared/ui";

export interface EmptyCategoryItemProps {
  textColor: string;
}

export const EmptyCategoryItem = React.memo(
  ({ textColor }: EmptyCategoryItemProps) => (
    <View style={styles.container}>
      <Text color={textColor} style={styles.text}>
        {I18n.t("noProductsInThisCategory")}
      </Text>
    </View>
  )
);

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  text: {
    textAlign: "center",
  },
});
