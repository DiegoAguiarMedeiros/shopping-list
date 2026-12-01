import React from "react";
import { FontAwesome } from "@expo/vector-icons";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IProduct } from "src/types";
import {
  GridItemWrapperCol,
  GridItemWrapperInner,
  GridItemWrapperRow,
  Text,
  Title,
  Title2,
} from "src/shared/ui";
import {
  formatListItemTitle,
  getItemIconColor,
  getItemIconName,
  showUnitFromAmount,
} from "../../utils";

export interface ListItemSummaryRowProps {
  item: IProduct;
  handlePress: VoidFunction;
  active: boolean;
}

export const ListItemSummaryRow = ({
  item,
  handlePress,
  active,
}: ListItemSummaryRowProps) => {
  const { ListRepository, ConfigRepository } = useStores();
  const itemsQTY =
    ListRepository.listActive?.itemsQTY &&
    ListRepository.listActive.itemsQTY[item.uuid]
      ? ListRepository.listActive.itemsQTY[item.uuid]
      : "1";

  return (
    <GridItemWrapperRow maxHeight={50}>
      <GridItemWrapperCol width="10%">
        <GridItemWrapperRow maxHeight={50}>
          <GridItemWrapperInner justify="center" align="center">
            <Title color={ConfigRepository.color.itemListItemOpenIcon}>
              <FontAwesome
                size={28}
                style={{ marginBottom: -3 }}
                color={getItemIconColor(item, itemsQTY, ConfigRepository.color)}
                name={getItemIconName(item, itemsQTY)}
              />
            </Title>
          </GridItemWrapperInner>
        </GridItemWrapperRow>
      </GridItemWrapperCol>
      <GridItemWrapperInner width="80%">
        <GridItemWrapperCol width="100%">
          <GridItemWrapperInner width="100%" height="50%">
            <Title2 color={ConfigRepository.color.text}>
              {formatListItemTitle(item.name, itemsQTY)}
            </Title2>
          </GridItemWrapperInner>
          <GridItemWrapperRow
            height="50%"
            justify="space-between"
            align="flex-start"
          >
            <GridItemWrapperInner
              width="50%"
              justify="flex-start"
              align="flex-start"
            >
              <Text color={ConfigRepository.color.textSecondary}>
                {I18n.t("total")}: {ConfigRepository.currency} {item.total}
              </Text>
            </GridItemWrapperInner>
            <GridItemWrapperInner
              width="50%"
              justify="flex-start"
              align="flex-start"
            >
              <Text color={ConfigRepository.color.textSecondary}>
                {showUnitFromAmount(item.amount)}
              </Text>
            </GridItemWrapperInner>
          </GridItemWrapperRow>
        </GridItemWrapperCol>
      </GridItemWrapperInner>
      <GridItemWrapperInner width="10%">
        <Title color={ConfigRepository.color.text} align="right">
          <FontAwesome
            onPress={handlePress}
            size={28}
            style={{ marginBottom: -3 }}
            name={active ? "angle-up" : "angle-down"}
          />
        </Title>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
  );
};

export default ListItemSummaryRow;
