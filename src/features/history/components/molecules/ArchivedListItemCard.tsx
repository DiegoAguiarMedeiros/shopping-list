import React from "react";
import { StyleSheet, useColorScheme, View } from "react-native";
import { useStores } from "src/context/StoreContext";
import { formatMoney } from "src/shared/utils";
import type { IProduct } from "src/types";
import {
  GridItemInner,
  GridItemWrapperCol,
  GridItemWrapperRow,
  Text,
  Title2,
} from "src/shared/ui";

export interface ArchivedListItemCardProps {
  item: IProduct;
  listId: string;
}

const ArchivedListItemCardInner = ({
  item,
}: Readonly<ArchivedListItemCardProps>) => {
  const colorScheme = useColorScheme();
  const { ConfigRepository } = useStores();

  if (!item.amount || item.amount.length === 0) {
    return (
      <GridItemInner
        underlayColor={ConfigRepository.color.itemListBackgroundUnderlay}
        borderColor={ConfigRepository.color.itemListBackgroundBorder}
        background={ConfigRepository.color.itemListBackground}
        height={60}
        row
        elevation={colorScheme === "light"}
      >
        <GridItemWrapperCol width="60%" height={60}>
          <Title2 color={ConfigRepository.color.text}>{item.name}</Title2>
        </GridItemWrapperCol>
        <GridItemWrapperCol width="40%" height={60}>
          <GridItemWrapperRow>
            <GridItemWrapperCol width="50%">
              <Text color={ConfigRepository.color.textSecondary}>0 Un</Text>
            </GridItemWrapperCol>
            <GridItemWrapperCol width="50%">
              <Text color={ConfigRepository.color.textSecondary} align="right">
                {ConfigRepository.currency} 0,00
              </Text>
            </GridItemWrapperCol>
          </GridItemWrapperRow>
        </GridItemWrapperCol>
      </GridItemInner>
    );
  }

  return (
    <>
      {item.amount.map((amount) => (
        <GridItemInner
          underlayColor={ConfigRepository.color.itemListBackgroundUnderlay}
          borderColor={ConfigRepository.color.itemListBackgroundBorder}
          background={ConfigRepository.color.itemListBackground}
          height={60}
          row
          elevation={colorScheme === "light"}
          key={`ContainerListItemListItem-${amount.uuid}`}
        >
          <GridItemWrapperCol width="60%">
            <Title2 color={ConfigRepository.color.text}>{item.name}</Title2>
          </GridItemWrapperCol>
          <GridItemWrapperCol width="40%">
            <GridItemWrapperRow>
              <GridItemWrapperCol width="50%">
                <Text color={ConfigRepository.color.text}>
                  {`${amount.quantity}`}{" "}
                  {amount.quantity.includes(".") ? "Kg" : "Un"}
                  {" x"}
                </Text>
              </GridItemWrapperCol>
              <GridItemWrapperCol width="50%">
                <Text
                  color={ConfigRepository.color.textSecondary}
                  align="right"
                >
                  {ConfigRepository.currency}{" "}
                  {formatMoney(Number(amount.amount))}
                </Text>
                <View
                  style={[
                    styles.totalLine,
                    { backgroundColor: ConfigRepository.color.primary },
                  ]}
                />
                <View style={styles.totalContainer}>
                  <Text color={ConfigRepository.color.primary} align="center">
                    {ConfigRepository.currency}{" "}
                    {formatMoney(
                      Number(amount.quantity) * Number(amount.amount)
                    )}
                  </Text>
                </View>
              </GridItemWrapperCol>
            </GridItemWrapperRow>
          </GridItemWrapperCol>
        </GridItemInner>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  totalLine: {
    width: "100%",
    height: 2,
  },
  totalContainer: {
    width: "100%",
    height: "49%",
  },
});

export const ArchivedListItemCard = React.memo(ArchivedListItemCardInner);
export default ArchivedListItemCard;
