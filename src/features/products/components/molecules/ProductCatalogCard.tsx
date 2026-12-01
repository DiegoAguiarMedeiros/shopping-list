import React, { useEffect, useRef } from "react";
import { useColorScheme } from "react-native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IProduct } from "src/types";
import {
  GridItemInner,
  GridItemWrapperInner,
  GridItemWrapperRow,
  SubTitle,
  SwipeableRow,
  type SwipeableRowRef,
  SwipeActionsPanel,
} from "src/shared/ui";
import { AveragePriceStat } from "../atoms";
import { LastPricesBadges } from "./LastPricesBadges";

export interface ProductCatalogCardProps {
  item: IProduct;
  onEdit: (product: IProduct) => void;
  onDelete: (product: IProduct) => void;
}

export const ProductCatalogCard = observer(
  ({ item, onEdit, onDelete }: Readonly<ProductCatalogCardProps>) => {
    const { ConfigRepository } = useStores();
    const colorScheme = useColorScheme();
    const rowRef = useRef<SwipeableRowRef>(null);
    const lastPrices = item.lastPrices ?? [];

    useEffect(() => {
      rowRef.current?.resetSwipeable();
    }, [item.uuid]);

    const renderRightActions = () => (
      <SwipeActionsPanel
        width={200}
        iconColor={ConfigRepository.color.swipeIcon}
        rippleColor={ConfigRepository.color.swipeIconUnderlay}
        actions={[
          {
            key: "edit",
            icon: "pencil",
            label: I18n.t("edit"),
            onPress: () => {
              rowRef.current?.handleCloseSwipeable();
              onEdit(item);
            },
          },
          {
            key: "delete",
            icon: "trash",
            label: I18n.t("delete"),
            onPress: () => {
              rowRef.current?.handleCloseSwipeable();
              onDelete(item);
            },
          },
        ]}
      />
    );

    return (
      <SwipeableRow
        ref={rowRef}
        renderRightActions={renderRightActions}
        rightThreshold={100}
      >
        <GridItemInner
          underlayColor={ConfigRepository.color.itemListBackgroundUnderlay}
          borderColor={ConfigRepository.color.itemListBackgroundBorder}
          background={ConfigRepository.color.itemListBackground}
          height={lastPrices.length > 0 ? 90 : 60}
          row={false}
          elevation={colorScheme === "light"}
        >
          <GridItemWrapperRow height={lastPrices.length > 0 ? 30 : 40}>
            <GridItemWrapperInner height={lastPrices.length > 0 ? 30 : 40}>
              <SubTitle color={ConfigRepository.color.text}>
                {item.name}
              </SubTitle>
            </GridItemWrapperInner>
          </GridItemWrapperRow>
          <GridItemWrapperRow height={lastPrices.length > 0 ? 60 : 0}>
            {lastPrices.length > 0 ? (
              <>
                <GridItemWrapperInner width="70%" justify="flex-start">
                  <LastPricesBadges lastPrices={lastPrices} />
                </GridItemWrapperInner>
                <GridItemWrapperInner width="30%" justify="flex-start">
                  <AveragePriceStat price={lastPrices} />
                </GridItemWrapperInner>
              </>
            ) : null}
          </GridItemWrapperRow>
        </GridItemInner>
      </SwipeableRow>
    );
  }
);

export default ProductCatalogCard;
