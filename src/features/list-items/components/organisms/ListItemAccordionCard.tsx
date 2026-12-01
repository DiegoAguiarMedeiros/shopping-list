import React from "react";
import { StyleSheet, useColorScheme, View } from "react-native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IProduct } from "src/types";
import {
  GridItemInner,
  GridItemNoSwipeable,
  GridItemWrapperCol,
  SwipeableRow,
  SwipeActionsPanel,
} from "src/shared/ui";
import { ListItemSummaryRow } from "../molecules";
import { PriceEntryPanel } from "./PriceEntryPanel";

export interface ListItemAccordionCardProps {
  item: IProduct;
  listId: string;
  handleOpen: (uuid: string, index: number) => void;
  handleClose: VoidFunction;
  active: boolean;
  index: number;
  tagRepository?: string;
}

const ITEM_HEIGHTS = [115, 180, 240, 280, 330];

const getAmountLength = (item: IProduct): number =>
  item.amount.filter((a) => a.amount !== "").length;

export const ListItemAccordionCard = observer(
  ({
    item,
    listId,
    handleOpen,
    handleClose,
    active,
    index,
  }: ListItemAccordionCardProps) => {
    const colorScheme = useColorScheme();
    const listProductUuid = `${listId}-${item.uuid}`;
    const {
      ListRepository,
      AmountRepository,
      ProductRepository,
      ConfigRepository,
    } = useStores();

    const handleDelete = () => {
      AmountRepository.removeAllItems(listProductUuid);
      ProductRepository.removeItemFromlist(item.uuid);
    };

    const renderRightActions = () => (
      <SwipeActionsPanel
        width={100}
        iconColor={ConfigRepository.color.swipeIcon}
        rippleColor={ConfigRepository.color.swipeIconUnderlay}
        actions={[
          {
            key: "delete",
            icon: "trash",
            label: I18n.t("delete"),
            onPress: handleDelete,
          },
        ]}
      />
    );

    const itemsQTY =
      ListRepository.listActive?.itemsQTY &&
      ListRepository.listActive.itemsQTY[item.uuid]
        ? ListRepository.listActive.itemsQTY[item.uuid]
        : "1";

    const toggleItem = active
      ? handleClose
      : () => handleOpen(item.uuid, index);

    const validCount = getAmountLength(item);

    const renderItemInner = () => (
      <GridItemInner
        onPress={toggleItem}
        underlayColor={ConfigRepository.color.itemListBackgroundUnderlay}
        borderColor={ConfigRepository.color.itemListItemOpenBackgroundBorder}
        background={
          active
            ? ConfigRepository.color.itemListItemOpenBackground
            : ConfigRepository.color.itemListBackground
        }
        height={active ? ITEM_HEIGHTS[validCount > 4 ? 4 : validCount] : 70}
        row
        elevation={colorScheme === "light"}
      >
        <GridItemWrapperCol width="100%">
          <ListItemSummaryRow
            item={item}
            handlePress={toggleItem}
            active={active}
          />

          {active && (
            <View style={styles.addPriceUnit}>
              <PriceEntryPanel
                amounts={item.amount}
                itemsQTY={itemsQTY}
                listProductUuid={listProductUuid}
              />
            </View>
          )}
        </GridItemWrapperCol>
      </GridItemInner>
    );

    return (
      <GridItemNoSwipeable>
        {active ? (
          renderItemInner()
        ) : (
          <SwipeableRow
            renderRightActions={renderRightActions}
            rightActionsWidth={100}
            rightThreshold={100}
          >
            {renderItemInner()}
          </SwipeableRow>
        )}
      </GridItemNoSwipeable>
    );
  }
);

const styles = StyleSheet.create({
  addPriceUnit: {
    flex: 1,
    width: "100%",
    paddingTop: 6,
  },
});

export default ListItemAccordionCard;
