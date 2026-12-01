import React, { useCallback } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { useNavigation } from "@react-navigation/native";
import { useStores } from "src/context/StoreContext";
import { useLayout } from "src/context/LayoutContext";
import type { IList } from "src/types";
import { Container, ContainerInner } from "src/shared/ui";
import { ListCard } from "../molecules";
import { ListForm } from "./ListForm";

export interface ListsDisplayProps {
  lists: IList[];
}

export const ListsDisplay = ({ lists }: ListsDisplayProps) => {
  const navigation = useNavigation<any>();
  const { ListRepository, ProductRepository, ConfigRepository } = useStores();
  const { openBottomSheet, closeBottomSheet } = useLayout();

  const handleOpenList = useCallback(
    (list: IList) => {
      closeBottomSheet();
      ListRepository.setListActive(list.uuid);
      ProductRepository.load();
      navigation.navigate("Items", { listId: list.uuid });
    },
    [closeBottomSheet, ListRepository, ProductRepository, navigation]
  );

  const handleEditList = useCallback(
    (list: IList) => {
      openBottomSheet(
        <ListForm
          action="editList"
          buttonText="edit"
          list={list}
          onClose={closeBottomSheet}
        />,
        "add"
      );
    },
    [openBottomSheet, closeBottomSheet]
  );

  const handleCopyList = useCallback(
    (list: IList, closeSwipeable: () => void) => {
      openBottomSheet(
        <ListForm
          action="copyList"
          buttonText="copy"
          list={list}
          onClose={closeBottomSheet}
          handleCloseSwipeableFromParent={closeSwipeable}
        />,
        "add"
      );
    },
    [openBottomSheet, closeBottomSheet]
  );

  const handleDeleteList = useCallback(
    (list: IList) => {
      ListRepository.removeItem(list.uuid);
    },
    [ListRepository]
  );

  const handleArchiveList = useCallback(
    (list: IList) => {
      ProductRepository.generateLastPrices(list.uuid);
      ListRepository.archiveList(list.uuid);
    },
    [ListRepository, ProductRepository]
  );

  const renderItem: ListRenderItem<IList> = ({ item }) => (
    <ListCard
      list={item}
      onOpen={handleOpenList}
      onEdit={handleEditList}
      onCopy={handleCopyList}
      onDelete={handleDeleteList}
      onArchive={handleArchiveList}
    />
  );

  return (
    <Container background={ConfigRepository.color.backgroundPrimary}>
      <ContainerInner background={ConfigRepository.color.backgroundPrimary}>
        <FlashList
          style={{ flex: 1, width: "100%" }}
          contentContainerStyle={{ width: "100%" }}
          data={lists}
          renderItem={renderItem}
          keyExtractor={(item) => `ListGridItem-${item.uuid}`}
          ListFooterComponent={<View style={{ width: "100%", height: 250 }} />}
        />
      </ContainerInner>
    </Container>
  );
};

export default ListsDisplay;
