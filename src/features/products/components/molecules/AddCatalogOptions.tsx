import React from "react";
import { StyleSheet, View } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { Button, SubTitle } from "src/shared/ui";

export interface AddCatalogOptionsProps {
  onSelectProduct: () => void;
  onSelectCategory: () => void;
  onCancel: () => void;
}

export const AddCatalogOptions = ({
  onSelectProduct,
  onSelectCategory,
  onCancel,
}: Readonly<AddCatalogOptionsProps>) => {
  const { ConfigRepository } = useStores();

  return (
    <View style={styles.container}>
      <SubTitle color={ConfigRepository.color.text}>
        {I18n.t("chooseWhatToAdd")}
      </SubTitle>
      <View style={styles.row}>
        <View style={styles.col}>
          <Button
            text={I18n.t("product")}
            radius
            background={ConfigRepository.color.bottomSheetButtonAddBackground}
            border={ConfigRepository.color.bottomSheetButtonAddBorder}
            textColor={ConfigRepository.color.bottomSheetButtonAddText}
            onPress={onSelectProduct}
          />
        </View>
        <View style={styles.col}>
          <Button
            text={I18n.t("category")}
            radius
            background={ConfigRepository.color.bottomSheetButtonAddBackground}
            border={ConfigRepository.color.bottomSheetButtonAddBorder}
            textColor={ConfigRepository.color.bottomSheetButtonAddText}
            onPress={onSelectCategory}
          />
        </View>
      </View>
      <Button
        text={I18n.t("cancel")}
        radius
        background={ConfigRepository.color.bottomSheetButtonCancelBackground}
        border={ConfigRepository.color.bottomSheetButtonCancelBorder}
        textColor={ConfigRepository.color.bottomSheetButtonCancelText}
        onPress={onCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  col: {
    flex: 1,
  },
});

export default AddCatalogOptions;
