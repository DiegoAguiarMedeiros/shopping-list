import React, { useEffect, useState } from "react";
import {
  type KeyboardTypeOptions,
  StyleSheet,
  TextInput,
  type TextInputKeyPressEvent,
  TouchableOpacity,
  View,
} from "react-native";
import { useStores } from "src/context/StoreContext";
import { Text } from "../../atoms";
import { QuantitySelectorButtons } from "./QuantitySelectorButtons";

export interface QuantitySelectorProps {
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  placeholder?: string;
  type: boolean;
  handleDecimalInputChange: (event: TextInputKeyPressEvent) => void;
  editItemsAmount?: (selectedValueSwitch: boolean) => void;
  TextInputBackgoundColor: string;
}

export const QuantitySelector = ({
  value,
  onDecrement,
  onIncrement,
  onChangeText,
  keyboardType = "numeric",
  placeholder,
  type,
  handleDecimalInputChange,
  editItemsAmount,
  TextInputBackgoundColor,
}: QuantitySelectorProps) => {
  const { ConfigRepository } = useStores();
  const [selectedValueSwitch, setSelectedValueSwitch] = useState(type);

  useEffect(() => {
    setSelectedValueSwitch(type);
  }, [type]);

  const onPress = () => {
    const currentIsKg = selectedValueSwitch;
    setSelectedValueSwitch(!currentIsKg);
    if (editItemsAmount) {
      // editItemsAmount updates both unit type and default quantity in a single atomic operation
      editItemsAmount(currentIsKg);
    } else {
      onChangeText(currentIsKg ? "1" : "1.000");
    }
  };

  return (
    <View style={styles.qtdContainer}>
      {selectedValueSwitch ? (
        <TextInput
          style={[
            styles.decimalInput,
            {
              backgroundColor: TextInputBackgoundColor,
              color: ConfigRepository.color.text,
            },
          ]}
          keyboardType="decimal-pad"
          placeholder="0.000"
          onKeyPress={(event) => handleDecimalInputChange(event)}
          value={value}
        />
      ) : (
        <QuantitySelectorButtons
          value={value}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholder={placeholder}
          TextInputBackgoundColor={TextInputBackgoundColor}
        />
      )}
      <TouchableOpacity
        style={[
          styles.qtdBtn,
          { backgroundColor: ConfigRepository.color.primary },
        ]}
        onPress={onPress}
      >
        <Text color={ConfigRepository.color.onPrimary}>
          {selectedValueSwitch ? "Kg" : "Un"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  qtdContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  qtdBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  decimalInput: {
    textAlign: "center",
    width: 100,
    height: 28,
    marginHorizontal: 6,
    borderRadius: 10,
    fontSize: 14,
    padding: 0,
  },
});

export default QuantitySelector;
