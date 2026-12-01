import React, { useCallback, useRef, useState } from "react";
import { View } from "react-native";
import {
  FlashList,
  type FlashListRef,
  type ListRenderItem,
} from "@shopify/flash-list";
import { observer } from "mobx-react-lite";
import { useStores } from "src/context/StoreContext";
import type { IProduct } from "src/types";
import { Container, ContainerInner, ListTotalBar } from "src/shared/ui";
import { ListItemAccordionCard } from "./ListItemAccordionCard";

export interface ListItemsDisplayProps {
  lists: IProduct[];
  tagRepository: string;
}

export const ListItemsDisplay = observer(
  ({ lists, tagRepository }: ListItemsDisplayProps) => {
    const { ListRepository, ConfigRepository } = useStores();
    const height =
      Array.isArray(ListRepository.listActive?.tags) &&
      ListRepository.listActive.tags.length > 1
        ? "95%"
        : "103.1%";
    const flatListRef = useRef<FlashListRef<IProduct> | null>(null);
    const [active, setActive] = useState("");

    const handleOpen = useCallback((uuid: string, index: number) => {
      if (index >= 0) {
        flatListRef.current?.scrollToIndex({ index, animated: true });
      }
      setActive(uuid);
    }, []);

    const handleClose = useCallback(() => {
      setActive("");
    }, []);

    const activeListId = ListRepository.listActive?.uuid ?? "";

    const renderItem: ListRenderItem<IProduct> = useCallback(
      ({ item, index }) => (
        <ListItemAccordionCard
          item={item}
          listId={activeListId}
          handleOpen={handleOpen}
          handleClose={handleClose}
          active={active === item.uuid}
          index={index}
          tagRepository={tagRepository}
        />
      ),
      [active, activeListId, handleClose, handleOpen, tagRepository]
    );

    return (
      <Container
        background={ConfigRepository.color.backgroundPrimary}
        height={height}
        style={{ paddingTop: height ? 0 : undefined }}
      >
        <ContainerInner
          height="95%"
          background={ConfigRepository.color.backgroundPrimary}
        >
          <FlashList
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{ width: "100%" }}
            ref={flatListRef}
            data={lists}
            extraData={active}
            renderItem={renderItem}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => `ListGridItem-${item.uuid}`}
            ListFooterComponent={<View style={{ width: "100%", height: 250 }} />}
          />

          <ListTotalBar
            height="5%"
            total={ListRepository.listActive?.total ?? 0}
            un={ListRepository.listActive?.totalUn ?? 0}
          />
        </ContainerInner>
      </Container>
    );
  }
);

export default ListItemsDisplay;
