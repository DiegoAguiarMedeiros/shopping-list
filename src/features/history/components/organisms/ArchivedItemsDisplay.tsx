import React, { useCallback } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { observer } from "mobx-react-lite";
import { useStores } from "src/context/StoreContext";
import type { IProduct } from "src/types";
import { Container, ContainerInner, ListTotalBar } from "src/shared/ui";
import { ArchivedListItemCard } from "../molecules";

export interface ArchivedItemsDisplayProps {
  lists: IProduct[];
}

export const ArchivedItemsDisplay = observer(
  ({ lists }: ArchivedItemsDisplayProps) => {
    const { ListRepository, ConfigRepository } = useStores();
    const activeListId = ListRepository.listActive?.uuid ?? "";

    const renderItem: ListRenderItem<IProduct> = useCallback(
      ({ item }) => (
        <ArchivedListItemCard item={item} listId={activeListId} />
      ),
      [activeListId]
    );

    return (
      <Container background={ConfigRepository.color.backgroundPrimary}>
        <ContainerInner
          height="97%"
          background={ConfigRepository.color.backgroundPrimary}
        >
          <FlashList
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{ width: "100%" }}
            data={lists}
            renderItem={renderItem}
            keyExtractor={(item) => `ListGridItem-${item.uuid}`}
            ListFooterComponent={<View style={{ height: 250 }} />}
          />
          <ListTotalBar
            height="3%"
            total={ListRepository.listActive?.total ?? 0}
            un={ListRepository.listActive?.totalUn ?? 0}
          />
        </ContainerInner>
      </Container>
    );
  }
);

export default ArchivedItemsDisplay;
