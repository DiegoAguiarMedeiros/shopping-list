import React, { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import UUIDGenerator from "react-native-uuid";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { ITag } from "src/types";
import {
  Button,
  ButtonsContainer,
  ButtonWrapper,
  FormContainer,
  InputContainer,
  InputText,
} from "src/shared/ui";

export interface CategoryFormProps {
  onClose: () => void;
  buttonText: "add" | "edit";
  action: "addTag" | "editTag";
  tag?: ITag;
}

export const CategoryForm = ({
  onClose,
  buttonText,
  action,
  tag,
}: CategoryFormProps) => {
  const { TagRepository, ConfigRepository } = useStores();
  const [name, setName] = useState(tag ? tag.name : "");

  useEffect(() => {
    setName(tag ? tag.name : "");
  }, [tag]);

  const closeSheet = () => {
    setName("");
    onClose();
    Keyboard.dismiss();
  };

  const addTag = () => {
    const trimmed = name.trim();
    if (trimmed) {
      closeSheet();
      const newTag: ITag = {
        uuid: String(UUIDGenerator.v4()),
        name: trimmed,
        productsQTD: 0,
      };
      TagRepository.addItem(newTag);
    }
  };

  const editTag = () => {
    const trimmed = name.trim();
    if (trimmed && tag) {
      closeSheet();
      TagRepository.editItem(tag.uuid, trimmed);
    }
  };

  const submitActions = {
    addTag,
    editTag,
  };

  const buttonLabels = {
    add: I18n.t("add"),
    edit: I18n.t("edit"),
  };

  return (
    <FormContainer>
      <InputContainer>
        <InputText
          background={ConfigRepository.color.backgroundPrimary}
          color={ConfigRepository.color.textSecondary}
          placeholderTextColor={ConfigRepository.color.textSecondary}
          placeholder={I18n.t("categoryName")}
          onChangeText={setName}
          value={name}
          onSubmitEditing={submitActions[action]}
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
            onPress={closeSheet}
            underlayColor={
              ConfigRepository.color.bottomSheetButtonCancelBackground
            }
          />
        </ButtonWrapper>
        <ButtonWrapper>
          <Button
            text={buttonLabels[buttonText]}
            radius
            textColor={ConfigRepository.color.bottomSheetButtonAddText}
            border={ConfigRepository.color.bottomSheetButtonAddBorder}
            background={ConfigRepository.color.bottomSheetButtonAddBackground}
            onPress={submitActions[action]}
            underlayColor={ConfigRepository.color.bottomSheetButtonAddUnderlay}
          />
        </ButtonWrapper>
      </ButtonsContainer>
    </FormContainer>
  );
};

export default CategoryForm;
