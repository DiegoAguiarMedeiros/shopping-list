import React from "react";
import { StyleSheet, View } from "react-native";

export interface SubHeaderProps {
  background: string;
  bottom?: React.ReactNode;
}

export const SubHeader = ({ background, bottom }: Readonly<SubHeaderProps>) => (
  <View style={[styles.containerHeader, { backgroundColor: background }]}>
    {bottom ? <View style={styles.containerHeaderBottom}>{bottom}</View> : null}
  </View>
);

const styles = StyleSheet.create({
  containerHeader: {
    width: "100%",
    flexDirection: "column",
  },
  containerHeaderBottom: {
    width: "100%",
    height: 55,
    justifyContent: "center",
  },
});

export default SubHeader;
