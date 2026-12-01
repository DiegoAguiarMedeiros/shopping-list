import React, { useEffect, useState } from "react";
import type { TextInputKeyPressEvent } from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useStores } from "src/context/StoreContext";
import { formatInput, formatMoney } from "src/shared/utils";
import type { IAmount } from "src/types";
import {
  GridItemInner,
  GridItemWrapperInner,
  GridItemWrapperRow,
  QuantitySelector,
  Text,
} from "src/shared/ui";

export interface PriceEntryItemProps {
  itemAmount: IAmount;
  listProductUuid: string;
}

export const PriceEntryItem = ({
  itemAmount,
  listProductUuid,
}: Readonly<PriceEntryItemProps>) => {
  const { AmountRepository, ProductRepository, ConfigRepository } = useStores();
  const [quantity, setQuantity] = useState(itemAmount.quantity);

  useEffect(() => {
    setQuantity(itemAmount.quantity);
  }, [itemAmount.quantity]);

  const syncProductTotals = () => {
    ProductRepository.load();
    ProductRepository.recalculateActiveListTotals();
  };

  const editItemsAmount = (selectedValueSwitch: boolean): void => {
    AmountRepository.changeAmountType(
      selectedValueSwitch,
      listProductUuid,
      itemAmount.uuid
    );
    syncProductTotals();
  };

  const deleteAmountInList = (): void => {
    AmountRepository.removeItem(listProductUuid, itemAmount.uuid);
    syncProductTotals();
  };

  const onDecrement = (): void => {
    if (Number(itemAmount.quantity) > 1) {
      AmountRepository.changeAmountQuantity(
        String(Number(itemAmount.quantity) - 1),
        listProductUuid,
        itemAmount.uuid
      );
      syncProductTotals();
    }
  };

  const onIncrement = (): void => {
    if (Number(itemAmount.quantity) < 99) {
      AmountRepository.changeAmountQuantity(
        String(Number(itemAmount.quantity) + 1),
        listProductUuid,
        itemAmount.uuid
      );
      syncProductTotals();
    }
  };

  const handleDecimalInputChange = (event: TextInputKeyPressEvent) => {
    const { key } = event.nativeEvent;
    const isValidKey = /^[\d.]$/.test(key) || key === "Backspace";
    if (!isValidKey) return;

    const formatedNumber =
      key === "Backspace"
        ? formatInput(itemAmount.quantity.slice(0, -1))
        : formatInput(itemAmount.quantity + key);

    if (Number(formatedNumber) >= 100) return;

    setQuantity(formatedNumber);
    AmountRepository.changeAmountQuantity(
      formatedNumber,
      listProductUuid,
      itemAmount.uuid
    );
    syncProductTotals();
  };

  const handleInputChange = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits === "") {
      setQuantity("");
      return;
    }
    const numeric = Number(digits);
    if (numeric >= 1 && numeric < 100) {
      const normalized = String(numeric);
      setQuantity(normalized);
      AmountRepository.changeAmountQuantity(
        normalized,
        listProductUuid,
        itemAmount.uuid
      );
      syncProductTotals();
    }
  };

  return (
    <GridItemInner
      underlayColor={ConfigRepository.color.backgroundPrimary}
      height={40}
      noPadding
    >
      <GridItemWrapperRow>
        <GridItemWrapperInner width="20%">
          <Text
            color={ConfigRepository.color.itemListItemOpenTextSecondary}
            align="center"
          >
            {ConfigRepository.currency} {formatMoney(Number(itemAmount.amount))}
          </Text>
        </GridItemWrapperInner>
        <GridItemWrapperInner width="60%">
          <QuantitySelector
            value={quantity}
            onDecrement={onDecrement}
            onIncrement={onIncrement}
            onChangeText={handleInputChange}
            type={!itemAmount.type}
            handleDecimalInputChange={handleDecimalInputChange}
            editItemsAmount={editItemsAmount}
            TextInputBackgoundColor={ConfigRepository.color.backgroundPrimary}
          />
        </GridItemWrapperInner>
        <GridItemWrapperInner width="20%">
          <FontAwesome
            size={28}
            style={{ marginBottom: -3 }}
            name="trash"
            color={ConfigRepository.color.itemListItemOpenTrashIcon}
            onPress={deleteAmountInList}
          />
        </GridItemWrapperInner>
      </GridItemWrapperRow>
    </GridItemInner>
  );
};

export default PriceEntryItem;
