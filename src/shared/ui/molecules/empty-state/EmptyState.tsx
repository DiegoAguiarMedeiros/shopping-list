import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useStores } from "src/context/StoreContext";
import { Container, ContainerInner, Text } from "../../atoms";

const emptyListImage = require("../../../../../assets/images/emptyList.png");

export interface EmptyStateProps {
  message?: string;
  mensage?: string;
}

export const EmptyState = ({ message, mensage }: Readonly<EmptyStateProps>) => {
  const { ConfigRepository } = useStores();
  const { color } = ConfigRepository;
  const displayMessage = message ?? mensage;

  return (
    <Container background={color.backgroundPrimary} noPadding height="100%">
      <ContainerInner justify="center" background={color.backgroundPrimary}>
        <View style={styles.imageWrapper}>
          <Image
            style={styles.image}
            source={emptyListImage}
            resizeMode="contain"
          />
        </View>
        <View
          style={[
            styles.messageWrapper,
            { backgroundColor: color.backgroundPrimary },
          ]}
        >
          <Text color={color.theme === "light" ? color.black : color.white}>
            {displayMessage}
          </Text>
        </View>
      </ContainerInner>
    </Container>
  );
};

const styles = StyleSheet.create({
  imageWrapper: {
    alignItems: "center",
    justifyContent: "center",
    height: 100,
  },
  image: {
    width: 300,
    height: 300,
  },
  messageWrapper: {
    marginTop: "20%",
  },
});

export default EmptyState;
