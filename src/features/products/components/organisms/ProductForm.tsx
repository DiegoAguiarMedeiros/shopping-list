import React, { useEffect, useMemo, useState } from "react";
import { Keyboard } from "react-native";
import UUIDGenerator from "react-native-uuid";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IProduct, ITagsSelect } from "src/types";
import {
  Button,
  ButtonsContainer,
  ButtonWrapper,
  FormContainer,
  InputContainer,
  InputSelect,
  InputText,
} from "src/shared/ui";

export interface ProductFormProps {
  onClose: () => void;
  tagUuid?: string;
  buttonText: "add" | "edit";
  action: "addList" | "editList";
  items?: IProduct;
}

export const ProductForm = observer(
  ({ onClose, tagUuid, buttonText, action, items }: ProductFormProps) => {
    const { ProductRepository, TagRepository, ConfigRepository } = useStores();
    const [newItem, setNewItem] = useState({
      item: items ? items.name : "",
      tag: tagUuid ?? (items ? items.tag : ""),
    });

    const tags = useMemo<ITagsSelect[]>(() => {
      if (tagUuid) return [];
      return [
        { name: I18n.t("selectCategory"), id: "" },
        ...TagRepository.getTagToSelect(),
      ];
    }, [tagUuid, TagRepository.tags, ConfigRepository.lang]);

    useEffect(() => {
      setNewItem({
        item: items ? items.name : "",
        tag: items ? items.tag : tagUuid ?? "",
      });
    }, [items, tagUuid]);

    const closeBottomSheet = () => {
      setNewItem({ item: "", tag: "" });
      onClose();
      Keyboard.dismiss();
    };

    const validForm = (
      item: string,
      tag: string,
      fixedTag?: string
    ): boolean => {
      if (!fixedTag && tag === "") return false;
      if (item.trim() === "") return false;
      return true;
    };

    const addProduct = (): void => {
      const trimmed = newItem.item.trim();
      const targetTag = tagUuid ?? newItem.tag;
      if (validForm(trimmed, targetTag, tagUuid)) {
        const newProduct: IProduct = {
          uuid: String(UUIDGenerator.v4()),
          name: trimmed,
          amount: [],
          unit: "Kg",
          tag: targetTag,
        };
        if (ProductRepository.addItem(newProduct)) {
          TagRepository.increaseProductQTD(targetTag);
        }
        closeBottomSheet();
      }
    };

    const editProduct = (): void => {
      const trimmed = newItem.item.trim();
      if (!trimmed || !items) return;

      const targetTag = newItem.tag || items.tag;
      if (ProductRepository.itemExistsByName(trimmed, items.uuid)) {
        ProductRepository.toast.showToast("productNameAlreadyExists");
        return;
      }

      closeBottomSheet();
      ProductRepository.editItem(items.uuid, trimmed, targetTag);
      if (targetTag !== items.tag) {
        TagRepository.increaseProductQTD(targetTag);
        TagRepository.decreaseProductQTD(items.tag);
      }
    };

    const buttonTextArr = {
      add: I18n.t("add"),
      edit: I18n.t("edit"),
    };

    const submitActions = {
      addList: addProduct,
      editList: editProduct,
    };

    return (
      <FormContainer>
        <InputContainer>
          <InputText
            background={ConfigRepository.color.backgroundPrimary}
            color={ConfigRepository.color.textSecondary}
            placeholderTextColor={ConfigRepository.color.textSecondary}
            placeholder={I18n.t("productsName")}
            onChangeText={(item) => setNewItem((prev) => ({ ...prev, item }))}
            value={newItem.item}
            onSubmitEditing={submitActions[action]}
          />
        </InputContainer>
        {!tagUuid && tags.length > 0 ? (
          <InputContainer>
            <InputSelect
              background={ConfigRepository.color.selectCategory}
              dropdownIconColor={ConfigRepository.color.primary}
              textColor={ConfigRepository.color.textSecondary}
              items={tags}
              selectedValue={newItem.tag}
              onValueChange={(itemValue) =>
                setNewItem((prev) => ({ ...prev, tag: itemValue }))
              }
            />
          </InputContainer>
        ) : null}

        <ButtonsContainer>
          <ButtonWrapper>
            <Button
              text={I18n.t("cancel")}
              radius
              border={ConfigRepository.color.bottomSheetButtonCancelBorder}
              background={
                ConfigRepository.color.bottomSheetButtonCancelBackground
              }
              textColor={ConfigRepository.color.bottomSheetButtonCancelText}
              onPress={closeBottomSheet}
              underlayColor={
                ConfigRepository.color.bottomSheetButtonCancelBackground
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
              onPress={submitActions[action]}
              underlayColor={
                ConfigRepository.color.bottomSheetButtonAddUnderlay
              }
            />
          </ButtonWrapper>
        </ButtonsContainer>
      </FormContainer>
    );
  }
);

export default ProductForm;
