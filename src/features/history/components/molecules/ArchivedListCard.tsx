import React, { useCallback } from "react";
import { useColorScheme } from "react-native";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { IList } from "src/types";
import {
  CircleProgress,
  GridItemInner,
  GridItemWrapperCol,
  GridItemWrapperInner,
  SwipeableRow,
  SwipeActionsPanel,
  Text,
  Title2,
} from "src/shared/ui";

export interface ArchivedListCardProps {
  list: IList;
  onOpen: (list: IList) => void;
  onDelete: (list: IList) => void;
}

export const ArchivedListCard = ({
  list,
  onOpen,
  onDelete,
}: Readonly<ArchivedListCardProps>) => {
  const { ConfigRepository } = useStores();
  const colorScheme = useColorScheme();
  const total = list.total ?? 0;
  const totalWithoutAmount = list.totalWithoutAmount ?? 0;
  const totalUn = list.totalUn ?? 0;

  const renderRightActions = useCallback(
    () => (
      <SwipeActionsPanel
        width={100}
        iconColor={ConfigRepository.color.swipeIcon}
        rippleColor={ConfigRepository.color.swipeIconUnderlay}
        actions={[
          {
            key: "delete",
            icon: "trash",
            label: I18n.t("delete"),
            onPress: () => onDelete(list),
          },
        ]}
      />
    ),
    [ConfigRepository.color, list, onDelete]
  );

  return (
    <SwipeableRow
      renderRightActions={renderRightActions}
      rightActionsWidth={100}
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
          <GridItemWrapperInner align="flex-start">
            <Title2 color={ConfigRepository.color.itemListText}>
              {list.name}
            </Title2>
            <Text color={ConfigRepository.color.itemListTextSecondary}>
              {I18n.t("total")}: {ConfigRepository.currency} {total.toFixed(2)}
            </Text>
          </GridItemWrapperInner>
        </GridItemWrapperCol>
        <GridItemWrapperCol width="15%">
          <GridItemWrapperInner align="flex-end">
            <CircleProgress
              textColor={ConfigRepository.color.text}
              activeStrokeColor={ConfigRepository.color.circularItemFilled}
              circleBackgroundColor={
                ConfigRepository.color.circularItemBackground
              }
              progress={totalUn && totalWithoutAmount ? totalWithoutAmount : 0}
              total={totalUn}
              size={22}
            />
          </GridItemWrapperInner>
        </GridItemWrapperCol>
      </GridItemInner>
    </SwipeableRow>
  );
};

export default ArchivedListCard;
