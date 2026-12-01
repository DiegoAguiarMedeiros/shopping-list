import React from "react";
import {
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  TouchableHighlight,
  type TouchableHighlightProps,
  View,
  type ViewStyle,
} from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useStores } from "src/context/StoreContext";
import type { FontAwesomeIconName } from "src/types";
import { Text } from "../typography";

export interface ButtonProps extends Omit<TouchableHighlightProps, "style"> {
  text?: string;
  textColor?: string;
  background?: string;
  border?: string;
  radius?: boolean;
  minWidth?: DimensionValue;
  icon?: FontAwesomeIconName;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  text,
  textColor,
  icon,
  background,
  border,
  onPress,
  radius,
  minWidth,
  underlayColor,
  style,
  ...rest
}) => {
  const { ConfigRepository } = useStores();

  return (
    <TouchableHighlight
      {...rest}
      onPress={onPress}
      underlayColor={underlayColor ?? ConfigRepository.color.secondary}
      style={[
        styles.button,
        {
          backgroundColor: background ?? ConfigRepository.color.primary,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: border ?? ConfigRepository.color.primary,
          borderRadius: radius ? 12 : 0,
          height: text === undefined ? "100%" : 45,
          minWidth: minWidth ?? 80,
        },
        style,
      ]}
    >
      <View style={styles.content}>
        {icon !== undefined && (
          <FontAwesome
            size={20}
            style={styles.icon}
            name={icon}
            color={textColor ?? ConfigRepository.color.onPrimary}
          />
        )}
        {text !== undefined && (
          <Text
            color={textColor ?? ConfigRepository.color.onPrimary}
            align="center"
          >
            {text}
          </Text>
        )}
      </View>
    </TouchableHighlight>
  );
};

const styles = StyleSheet.create({
  button: {
    width: "100%",
    paddingVertical: 5,
    paddingHorizontal: 10,
    minHeight: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginBottom: -3,
    marginRight: 10,
  },
});

export default Button;
