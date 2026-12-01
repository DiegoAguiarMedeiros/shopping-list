import React from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { Button } from "src/shared/ui";

export interface CategoryFilterChipsProps {
  tags: string[];
  filter: string;
}

export const CategoryFilterChips = ({
  tags,
  filter,
}: CategoryFilterChipsProps) => {
  const { TagRepository, ProductRepository, ConfigRepository } = useStores();

  const renderButton = ({ item }: { item: string }) => {
    const allLabel = I18n.t("all");
    const tag =
      item === allLabel ? { name: item } : TagRepository.getItem(item);

    if (!tag?.name) {
      return null;
    }

    const isActive = filter === tag.name;

    return (
      <View style={styles.buttonContainer}>
        <Button
          onPress={() => ProductRepository.setTagFilter(tag.name)}
          radius
          border={
            isActive
              ? ConfigRepository.color.filterButtonActiveBorder
              : ConfigRepository.color.filterButtonBorder
          }
          background={
            isActive
              ? ConfigRepository.color.filterButtonActiveBackground
              : ConfigRepository.color.filterButtonBackground
          }
          textColor={
            isActive
              ? ConfigRepository.color.filterButtonActiveText
              : ConfigRepository.color.filterButtonText
          }
          underlayColor={ConfigRepository.color.backgroundTertiary}
          text={tag.name}
          style={{ height: 35 }}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        style={styles.list}
        horizontal
        data={[I18n.t("all"), ...tags]}
        keyExtractor={(item) => item}
        renderItem={renderButton}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },
  list: {
    width: "100%",
    height: 40,
  },
  listContent: {
    alignItems: "center",
    paddingHorizontal: 5,
  },
  buttonContainer: {
    paddingLeft: 5,
    paddingRight: 5,
    marginRight: 5,
    marginLeft: 5,
  },
});

export default CategoryFilterChips;
