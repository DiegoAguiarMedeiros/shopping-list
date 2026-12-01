import React from "react";
import { Dimensions, StyleSheet, View } from "react-native";

export const FormContainer: React.FC<React.PropsWithChildren> = ({
  children,
}) => <View style={styles.formContainer}>{children}</View>;

export const InputContainer: React.FC<React.PropsWithChildren> = ({
  children,
}) => <View style={styles.inputContainer}>{children}</View>;

export const ButtonsContainer: React.FC<React.PropsWithChildren> = ({
  children,
}) => <View style={styles.buttonsContainer}>{children}</View>;

export const ButtonWrapper: React.FC<React.PropsWithChildren> = ({
  children,
}) => <View style={styles.buttonWrapper}>{children}</View>;

const styles = StyleSheet.create({
  formContainer: {
    width: Dimensions.get("window").width,
    flex: 1,
    paddingVertical: 25,
    paddingHorizontal: 0,
  },
  inputContainer: {
    width: "100%",
    height: 65,
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 15,
  },
  buttonsContainer: {
    paddingHorizontal: 15,
    width: "100%",
    gap: 10,
    height: 65,
    flexDirection: "row",
    alignItems: "center",
  },
  buttonWrapper: {
    flex: 1,
  },
});
