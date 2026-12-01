import React, { useEffect, useRef } from "react";
import { Animated, KeyboardAvoidingView, StyleSheet } from "react-native";
import { useStores } from "src/context/StoreContext";
import type { BottomSheetProps } from "src/types";

const HEIGHT_MAP = {
  add: 176,
  edit: 238,
  options: 178,
  addProduct: 238,
  addCategory: 176,
} as const;

export const BottomSheet = ({
  isVisible,
  children,
  height,
}: BottomSheetProps) => {
  const animation = useRef(new Animated.Value(0)).current;
  const { ConfigRepository } = useStores();

  const translateY = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [250, 0],
  });

  useEffect(() => {
    Animated.timing(animation, {
      toValue: isVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isVisible, animation]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      pointerEvents={isVisible ? "auto" : "none"}
      style={styles.wrapper}
    >
      <Animated.View
        style={[
          styles.sheet,
          {
            height: HEIGHT_MAP[height],
            backgroundColor: ConfigRepository.color.backgroundBottomSheet,
            transform: [{ translateY }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});

export type { BottomSheetProps };
export default BottomSheet;
