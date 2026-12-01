import React from "react";
import { Pressable, StyleSheet } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useStores } from "src/context/StoreContext";
import type { RoutesProps } from "src/types";
import {
  Container,
  ContainerInner,
  GridItemWrapperInner,
  GridItemWrapperRow,
  Text,
} from "../../atoms";

export interface BottomNavigationProps {
  routes: RoutesProps[];
  active: string;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  routes,
  active,
}) => {
  const { ConfigRepository } = useStores();

  return (
    <Container
      background={ConfigRepository.color.backgroundBottomNavigation}
      height={55}
      noPadding
      elevation={false}
    >
      <ContainerInner>
        <GridItemWrapperRow height={100} justify="space-evenly">
          {routes.map((r) =>
            r.addButton ? (
              <GridItemWrapperInner width="15%" key={`ItemAdd-${r.name}`}>
                <Pressable
                  style={[
                    styles.itemAddButton,
                    {
                      backgroundColor: ConfigRepository.color.primary,
                      borderWidth: 1,
                      borderStyle: "solid",
                      borderColor: ConfigRepository.color.primary,
                    },
                  ]}
                  onPress={() => r.func()}
                >
                  <Text
                    color={ConfigRepository.color.onPrimaryStrong}
                    align="center"
                  >
                    <FontAwesome
                      size={25}
                      name={r.icon}
                      color={ConfigRepository.color.onPrimaryStrong}
                    />
                  </Text>
                </Pressable>
              </GridItemWrapperInner>
            ) : (
              <GridItemWrapperInner width="20%" key={`Item-${r.name}`}>
                <Pressable
                  onPress={() => r.func()}
                  style={[
                    styles.item,
                    {
                      borderTopWidth: r.name === active ? 2 : 0,
                      borderStyle: "solid",
                      borderColor: ConfigRepository.color.primary,
                    },
                  ]}
                >
                  <Text color={ConfigRepository.color.primary} align="center">
                    <FontAwesome
                      size={25}
                      name={r.icon}
                      color={
                        r.name === active
                          ? ConfigRepository.color.primary
                          : ConfigRepository.color.menuButtonColor
                      }
                    />
                  </Text>
                </Pressable>
              </GridItemWrapperInner>
            )
          )}
        </GridItemWrapperRow>
      </ContainerInner>
    </Container>
  );
};

const styles = StyleSheet.create({
  itemAddButton: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: -10,
    borderRadius: 100,
    width: 60,
    height: 60,
  },
  item: {
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    width: "100%",
  },
});

export default BottomNavigation;
