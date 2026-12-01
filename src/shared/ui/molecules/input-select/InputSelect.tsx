import React from "react";
import { StyleSheet, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import type { ITagsProductsMultiSelect } from "src/types";

export interface InputSelectProps {
  items: { name: string; id: string }[] | ITagsProductsMultiSelect[];
  selectedValue: string;
  onValueChange: (itemValue: string, itemIndex: number) => void;
  onFocus?: () => void;
  background: string;
  dropdownIconColor: string;
  textColor: string;
}

export const InputSelect = ({
  items,
  selectedValue,
  onValueChange,
  onFocus,
  background,
  dropdownIconColor,
  textColor,
}: InputSelectProps) => (
  <View style={styles.container}>
    <Picker
      style={[styles.select, { backgroundColor: background, color: textColor }]}
      onFocus={() => onFocus && onFocus()}
      selectedValue={selectedValue}
      onValueChange={(itemValue, index) =>
        onValueChange(itemValue as string, index)
      }
      dropdownIconColor={dropdownIconColor}
    >
      {items.map((item) => (
        <Picker.Item
          style={{
            backgroundColor: background,
            color: textColor,
            fontSize: 16,
          }}
          key={`Picker.Item.${item.id}`}
          label={item.name}
          value={item.id}
        />
      ))}
    </Picker>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 10,
  },
  select: {
    width: "100%",
    height: 55,
    justifyContent: "center",
  },
});

export default InputSelect;
