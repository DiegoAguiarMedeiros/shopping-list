import React, { useState } from "react";
import { Keyboard } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IList, ITagsProductsMultiSelect } from "src/types";
import {
  Button,
  ButtonsContainer,
  ButtonWrapper,
  FormContainer,
  InputContainer,
  SectionedMultiSelect,
} from "src/shared/ui";

export interface AddListItemsFormProps {
  onClose: () => void;
  list: IList;
  buttonText: "add" | "edit";
}

export const AddListItemsForm = ({
  onClose,
  buttonText,
}: AddListItemsFormProps) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [itemQuantities, setItemQuantities] = useState<Record<string, string>>(
    {}
  );

  const { ListRepository, ProductRepository, ConfigRepository } = useStores();

  const [products, setProducts] = useState<ITagsProductsMultiSelect[]>(() =>
    ProductRepository.getProductsToSelect()
  );

  const updateSelect = (): void => {
    setProducts(ProductRepository.getProductsToSelect());
  };

  const closeBottomSheet = () => {
    setSelectedIds([]);
    setItemQuantities({});
    onClose();
    Keyboard.dismiss();
  };

  const addListItem = (): void => {
    if (selectedIds.length === 0) return;

    const idsToAdd = [...selectedIds];
    const qtsToAdd = { ...itemQuantities };
    closeBottomSheet();

    ListRepository.addItemsTolist(idsToAdd, qtsToAdd);
    ListRepository.updateTags(
      ProductRepository.getAllTagsByProductUuid(
        ListRepository.listActive?.items ?? idsToAdd
      )
    );
    ProductRepository.load();
    ProductRepository.recalculateActiveListTotals();
    updateSelect();
  };

  const buttonTextArr = {
    add: I18n.t("add"),
    edit: I18n.t("edit"),
  };

  return (
    <FormContainer>
      <InputContainer>
        <SectionedMultiSelect
          onFocus={updateSelect}
          items={products || []}
          selectedItems={selectedIds}
          onValueChange={setSelectedIds}
          onQuantitiesChange={setItemQuantities}
        />
      </InputContainer>
      <ButtonsContainer>
        <ButtonWrapper>
          <Button
            text={I18n.t("cancel")}
            radius
            border={ConfigRepository.color.bottomSheetButtonCancelBorder}
            background={ConfigRepository.color.bottomSheetButtonCancelBackground}
            textColor={ConfigRepository.color.bottomSheetButtonCancelText}
            onPress={closeBottomSheet}
            underlayColor={
              ConfigRepository.color.bottomSheetButtonCancelUnderlay
            }
          />
        </ButtonWrapper>
        <ButtonWrapper>
          <Button
            text={buttonTextArr[buttonText]}
            radius
            textColor={ConfigRepository.color.bottomSheetButtonAddText}
            border={ConfigRepository.color.bottomSheetButtonAddBorder}
            background={ConfigRepository.color.bottomSheetButtonAddBackground}
            onPress={addListItem}
            underlayColor={ConfigRepository.color.bottomSheetButtonAddUnderlay}
          />
        </ButtonWrapper>
      </ButtonsContainer>
    </FormContainer>
  );
};

export default AddListItemsForm;
