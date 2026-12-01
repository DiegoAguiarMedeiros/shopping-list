import React from "react";
import { ScrollView } from "react-native";
import type { IAmount } from "src/types";
import { PriceEntryItem } from "./PriceEntryItem";

export interface PriceEntryListProps {
  item: IAmount[];
  listProductUuid: string;
}

export const PriceEntryList = ({
  item,
  listProductUuid,
}: Readonly<PriceEntryListProps>) => (
  <ScrollView
    style={{ width: "100%" }}
    nestedScrollEnabled
    keyboardShouldPersistTaps="handled"
  >
    {item
      .filter(
        (itemAmount) =>
          itemAmount && itemAmount.amount && itemAmount.amount !== ""
      )
      .map((itemAmount) => (
        <PriceEntryItem
          listProductUuid={listProductUuid}
          itemAmount={itemAmount}
          key={itemAmount.uuid}
        />
      ))}
  </ScrollView>
);

export default PriceEntryList;
