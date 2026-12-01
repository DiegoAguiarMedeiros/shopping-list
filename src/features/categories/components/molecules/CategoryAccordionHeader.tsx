import React, { useEffect, useRef } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { I18n } from "src/locales";
import type { ITag } from "src/types";
import {
  SwipeableRow,
  type SwipeableRowRef,
  SwipeActionsPanel,
  Text,
  Title2,
} from "src/shared/ui";

export interface CategoryAccordionHeaderProps {
  tag: ITag;
  productCount: number;
  isExpanded: boolean;
  backgroundColor: string;
  textColor: string;
  primaryColor: string;
  badgeTextColor: string;
  swipeIconColor: string;
  swipeRippleColor: string;
  onToggle: (tagUuid: string) => void;
  onEdit?: (tag: ITag) => void;
  onDelete?: (tag: ITag) => void;
}

export const CategoryAccordionHeader = React.memo(
  ({
    tag,
    productCount,
    isExpanded,
    backgroundColor,
    textColor,
    primaryColor,
    badgeTextColor,
    swipeIconColor,
    swipeRippleColor,
    onToggle,
    onEdit,
    onDelete,
  }: CategoryAccordionHeaderProps) => {
    const rowRef = useRef<SwipeableRowRef>(null);
    const canManageCategory =
      tag.uuid !== "uncategorized" && Boolean(onEdit && onDelete);

    useEffect(() => {
      rowRef.current?.resetSwipeable();
    }, [tag.uuid]);

    const headerContent = (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onToggle(tag.uuid)}
        style={[styles.header, { backgroundColor }]}
      >
        <View style={styles.titleBox}>
          <Title2 color={textColor}>{tag.name}</Title2>
        </View>
        <View style={styles.rightBox}>
          <View style={[styles.badge, { backgroundColor: primaryColor }]}>
            <Text color={badgeTextColor}>
              {productCount} {I18n.t("products")}
            </Text>
          </View>
          <FontAwesome
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={14}
            color={textColor}
          />
        </View>
      </TouchableOpacity>
    );

    if (!canManageCategory || !onEdit || !onDelete) {
      return headerContent;
    }

    const renderRightActions = () => (
      <SwipeActionsPanel
        width={200}
        iconColor={swipeIconColor}
        rippleColor={swipeRippleColor}
        actions={[
          {
            key: "edit",
            icon: "pencil",
            label: I18n.t("edit"),
            onPress: () => {
              rowRef.current?.handleCloseSwipeable();
              onEdit(tag);
            },
          },
          {
            key: "delete",
            icon: "trash",
            label: I18n.t("delete"),
            onPress: () => {
              rowRef.current?.handleCloseSwipeable();
              onDelete(tag);
            },
          },
        ]}
      />
    );

    return (
      <SwipeableRow
        ref={rowRef}
        renderRightActions={renderRightActions}
        rightThreshold={100}
      >
        {headerContent}
      </SwipeableRow>
    );
  }
);

const styles = StyleSheet.create({
  header: {
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleBox: {
    flex: 1,
    marginRight: 8,
    justifyContent: "center",
  },
  rightBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
});
