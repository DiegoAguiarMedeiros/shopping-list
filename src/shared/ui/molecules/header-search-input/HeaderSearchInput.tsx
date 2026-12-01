import React, { useEffect, useRef } from "react";
import {
  Dimensions,
  StyleSheet,
  TextInput,
  type TextInputProps,
} from "react-native";
import { useStores } from "src/context/StoreContext";

export interface HeaderSearchInputProps extends TextInputProps {
  placeholder: string;
}

export const HeaderSearchInput: React.FC<HeaderSearchInputProps> = ({
  placeholder,
  style,
  ...rest
}) => {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { ConfigRepository } = useStores();

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <TextInput
      ref={inputRef}
      style={[
        styles.input,
        {
          backgroundColor: ConfigRepository.color.secondary,
          borderColor: ConfigRepository.color.secondary,
          color: ConfigRepository.color.onPrimary,
        },
        style,
      ]}
      placeholder={placeholder}
      placeholderTextColor={ConfigRepository.color.onPrimary}
      {...rest}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    width: Dimensions.get("window").width - 110,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 16,
  },
});

export default HeaderSearchInput;
