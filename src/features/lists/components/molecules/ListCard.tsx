import React, { useEffect, useRef } from "react";
import { Dimensions, useColorScheme } from "react-native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { formatMoney } from "src/shared/utils";
import type { IList } from "src/types";
import {
  CircleProgress,
  GridItemInner,
  GridItemWrapperCol,
  GridItemWrapperInner,
  SwipeableRow,
  type SwipeableRowRef,
  SwipeActionsPanel,
  Text,
  Title2,
} from "src/shared/ui";

const SWIPE_WIDTH = Dimensions.get("window").width * 0.6;

export interface ListCardProps {
  list: IList;
  onOpen: (list: IList) => void;
  onEdit: (list: IList) => void;
  onCopy: (list: IList, closeSwipeable: () => void) => void;
  onDelete: (list: IList) => void;
  onArchive: (list: IList) => void;
}

export const ListCard = observer(
  ({
    list,
    onOpen,
    onEdit,
    onCopy,
    onDelete,
    onArchive,
  }: Readonly<ListCardProps>) => {
    const colorScheme = useColorScheme();
    const { ConfigRepository } = useStores();
    const rowRef = useRef<SwipeableRowRef>(null);

    const closeSwipeable = () => {
      rowRef.current?.handleCloseSwipeable();
    };

    useEffect(() => {
      closeSwipeable();
    }, [list.name]);

    const total = list.total ?? 0;
    const totalUn = list.totalUn ?? 0;
    const totalWithoutAmount = list.totalWithoutAmount ?? 0;

    const renderRightActions = () => (
      <SwipeActionsPanel
        width={SWIPE_WIDTH}
        iconColor={ConfigRepository.color.swipeIcon}
        rippleColor={ConfigRepository.color.swipeIconUnderlay}
        actions={[
          {
            key: "archive",
            icon: "archive",
            label: I18n.t("archive"),
            onPress: () => onArchive(list),
          },
          {
            key: "copy",
            icon: "copy",
            label: I18n.t("copy"),
            onPress: () => onCopy(list, closeSwipeable),
          },
          {
            key: "edit",
            icon: "pencil",
            label: I18n.t("edit"),
            onPress: () => onEdit(list),
          },
          {
            key: "delete",
            icon: "trash",
            label: I18n.t("delete"),
            onPress: () => onDelete(list),
          },
        ]}
      />
    );

    return (
      <SwipeableRow
        ref={rowRef}
        renderRightActions={renderRightActions}
        rightActionsWidth={SWIPE_WIDTH}
      >
        <GridItemInner
          underlayColor={ConfigRepository.color.itemListBackgroundUnderlay}
          borderColor={ConfigRepository.color.itemListBackgroundBorder}
          background={ConfigRepository.color.itemListBackground}
          height={70}
          row
          onPress={() => onOpen(list)}
          elevation={colorScheme === "light"}
        >
          <GridItemWrapperCol width="85%">
            <GridItemWrapperInner justify="center" align="flex-start">
              <Title2 color={ConfigRepository.color.itemListText}>
                {list.name}
              </Title2>
              <Text color={ConfigRepository.color.itemListTextSecondary}>
                {I18n.t("total")}: {ConfigRepository.currency}{" "}
                {formatMoney(total)}
              </Text>
            </GridItemWrapperInner>
          </GridItemWrapperCol>
          <GridItemWrapperCol width="15%">
            <GridItemWrapperInner>
              <CircleProgress
                textColor={ConfigRepository.color.text}
                activeStrokeColor={ConfigRepository.color.circularItemFilled}
                circleBackgroundColor={
                  ConfigRepository.color.circularItemBackground
                }
                progress={
                  totalUn && totalWithoutAmount ? totalWithoutAmount : 0
                }
                total={totalUn}
                size={22}
              />
            </GridItemWrapperInner>
          </GridItemWrapperCol>
        </GridItemInner>
      </SwipeableRow>
    );
  }
);

export default ListCard;
