import React, { useCallback } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import { useStores } from "src/context/StoreContext";
import type { IList } from "src/types";
import { Container, ContainerInner } from "src/shared/ui";
import { ArchivedListCard } from "../molecules";

export interface ArchivedListsDisplayProps {
  lists: IList[];
}

export const ArchivedListsDisplay = observer(
  ({ lists }: ArchivedListsDisplayProps) => {
    const navigation = useNavigation<any>();
    const {
      ListRepository,
      ProductRepository,
      TagRepository,
      ConfigRepository,
    } = useStores();

    const handleOpen = useCallback(
      (list: IList) => {
        ListRepository.setListActive(list.uuid);
        TagRepository.setTagAcitveNull();
        ProductRepository.load();
        navigation.navigate("ItemsArchived", { listId: list.uuid });
      },
      [ListRepository, ProductRepository, TagRepository, navigation]
    );

    const handleDelete = useCallback(
      (list: IList) => {
        ListRepository.removeItemArchived(list.uuid);
      },
      [ListRepository]
    );

    const renderItem: ListRenderItem<IList> = useCallback(
      ({ item }) => (
        <ArchivedListCard
          list={item}
          onOpen={handleOpen}
          onDelete={handleDelete}
        />
      ),
      [handleOpen, handleDelete]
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
  }
);

export default ArchivedListsDisplay;
