import React, { useEffect, useState } from "react";
import { Keyboard } from "react-native";
import UUIDGenerator from "react-native-uuid";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IList } from "src/types";
import {
  Button,
  ButtonsContainer,
  ButtonWrapper,
  FormContainer,
  InputContainer,
  InputText,
} from "src/shared/ui";

export interface ListFormProps {
  onClose: () => void;
  listId?: string;
  buttonText: "add" | "edit" | "copy";
  action: "addList" | "editList" | "copyList";
  list?: IList;
  handleCloseSwipeableFromParent?: () => void;
}

export const ListForm = ({
  onClose,
  buttonText,
  action,
  list,
  handleCloseSwipeableFromParent,
}: ListFormProps) => {
  const { ListRepository, ConfigRepository } = useStores();
  const [name, setName] = useState(list ? list.name : "");

  useEffect(() => {
    setName(list ? list.name : "");
  }, [list]);

  const closeBottomSheet = () => {
    setName("");
    onClose();
    Keyboard.dismiss();
  };

  const addList = (): void => {
    const trimmed = name.trim();
    if (!trimmed) return;
    closeBottomSheet();
    const newItem: IList = {
      uuid: String(UUIDGenerator.v4()),
      name: trimmed,
      tags: [],
      items: [],
      createAt: Date.now(),
    };
    ListRepository.addItem(newItem);
  };

  const copyList = (): void => {
    const trimmed = name.trim();
    if (trimmed && list) {
      closeBottomSheet();
      ListRepository.copyItem(list.uuid, trimmed);
      if (handleCloseSwipeableFromParent) handleCloseSwipeableFromParent();
    }
  };

  const editList = (): void => {
    const trimmed = name.trim();
    if (trimmed && list) {
      closeBottomSheet();
      ListRepository.editItem(list.uuid, trimmed);
    }
  };

  const buttonTextArr = {
    add: I18n.t("add"),
    edit: I18n.t("edit"),
    copy: I18n.t("copy"),
  };

  const submitActions = {
    addList,
    editList,
    copyList,
  };

  return (
    <FormContainer>
      <InputContainer>
        <InputText
          background={ConfigRepository.color.backgroundPrimary}
          color={ConfigRepository.color.textSecondary}
          placeholderTextColor={ConfigRepository.color.textSecondary}
          placeholder={I18n.t("listName")}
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
            underlayColor={ConfigRepository.color.bottomSheetButtonAddUnderlay}
          />
        </ButtonWrapper>
      </ButtonsContainer>
    </FormContainer>
  );
};

export default ListForm;
