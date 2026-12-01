import React from "react";
import type { DimensionValue } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { formatMoney } from "src/shared/utils";
import { GridItemWrapperInner, GridItemWrapperRow, Text } from "../../atoms";

export interface ListTotalBarProps {
  total: number;
  un: number;
  height: DimensionValue;
}

export const ListTotalBar = ({ total, un, height }: ListTotalBarProps) => {
  const { ConfigRepository } = useStores();

  return (
    <GridItemWrapperRow height={height}>
      <GridItemWrapperInner
        width="50%"
        justify="flex-start"
        align="flex-start"
      >
        <Text color={ConfigRepository.color.text}>
          {I18n.t("totalItems")}: {un}
        </Text>
      </GridItemWrapperInner>
      <GridItemWrapperInner width="50%" justify="flex-start" align="flex-end">
        <Text color={ConfigRepository.color.text} align="right">
          {I18n.t("total")}: {ConfigRepository.currency} {formatMoney(total)}
        </Text>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
  );
};

export default ListTotalBar;
