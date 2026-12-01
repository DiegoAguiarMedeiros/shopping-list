import React, { useState } from "react";
import UUIDGenerator from "react-native-uuid";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { parsePositiveAmount, sanitizeCurrencyInput } from "src/shared/utils";
import type { IAmount } from "src/types";
import {
  Button,
  Container,
  ContainerInner,
  GridItemWrapperInner,
  GridItemWrapperRow,
  InputText,
} from "src/shared/ui";
import { PriceEntryList } from "../molecules";

export interface PriceEntryPanelProps {
  amounts: IAmount[];
  itemsQTY: string;
  listProductUuid: string;
}

const ROW_HEIGHTS = [3, 62, 124, 164, 214];

export const PriceEntryPanel = ({
  listProductUuid,
  amounts,
  itemsQTY,
}: Readonly<PriceEntryPanelProps>) => {
  const { AmountRepository, ProductRepository, ConfigRepository } = useStores();
  const [newItem, setNewItem] = useState("");

  const addAmount = (): void => {
    const parsedPrice = parsePositiveAmount(newItem);
    if (parsedPrice === null) return;

    setNewItem("");

    const emptyPlaceholder = amounts.find(
      (a) => !a.amount || a.amount === "" || a.amount === "0"
    );
    if (emptyPlaceholder) {
      AmountRepository.removeItem(listProductUuid, emptyPlaceholder.uuid);
    }

    const newAmount: IAmount = {
      uuid: String(UUIDGenerator.v4()),
      amount: String(parsedPrice),
      type: !itemsQTY.includes("."),
      quantity: itemsQTY,
    };
    AmountRepository.addItem(listProductUuid, newAmount);
    ProductRepository.load();
    ProductRepository.recalculateActiveListTotals();
  };

  const validAmounts = amounts.filter((a) => a.amount && a.amount !== "");
  const amountCount = validAmounts.length;
  const useScroll = amountCount > 4;

  return (
    <Container noPadding>
      <ContainerInner>
        <GridItemWrapperRow
          {...(useScroll
            ? { maxHeight: 214 }
            : { height: ROW_HEIGHTS[amountCount] })}
        >
          {validAmounts.length > 0 ? (
            <PriceEntryList
              listProductUuid={listProductUuid}
              item={validAmounts}
              key={`ListPriceGrid-${listProductUuid}`}
            />
          ) : null}
        </GridItemWrapperRow>
        <GridItemWrapperRow maxHeight={40}>
          <GridItemWrapperInner width="78%" height="100%">
            <InputText
              background={ConfigRepository.color.backgroundPrimary}
              color={ConfigRepository.color.textSecondary}
              placeholderTextColor={ConfigRepository.color.textSecondary}
              radius
              placeholder={I18n.t("value")}
              onChangeText={(valor) => setNewItem(sanitizeCurrencyInput(valor))}
              keyboardType="decimal-pad"
              value={newItem}
              onSubmitEditing={addAmount}
              blurOnSubmit={false}
            />
          </GridItemWrapperInner>
          <GridItemWrapperInner width="22%" height="100%">
            <Button
              style={{
                width: "100%",
                borderTopRightRadius: 10,
                borderBottomRightRadius: 10,
              }}
              minWidth={0}
              radius={false}
              icon="send"
              textColor={ConfigRepository.color.itemListItemOpenButtonSendText}
              onPress={addAmount}
            />
          </GridItemWrapperInner>
        </GridItemWrapperRow>
      </ContainerInner>
    </Container>
  );
};

export default PriceEntryPanel;
