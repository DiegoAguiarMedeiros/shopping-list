import React, { useCallback, useEffect, useRef } from "react";
import { TouchableHighlight } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useLayout } from "src/context/LayoutContext";
import { CircleProgress, ContainerCP, EmptyState, Title } from "src/shared/ui";
import { AddListItemsForm } from "../components";
import { useListItems } from "../hooks";
import { ListItemsView } from "./ListItemsView";

export const ListItemsPage = observer(() => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const wasFocusedRef = useRef(false);
  const {
    closeBottomSheet,
    setHeaderOptions,
    registerDefaultBottomSheetContent,
    setActiveRoute,
  } = useLayout();
  const {
    activeList,
    products,
    tagFilter,
    colors,
    hasVisibleItems,
    loadListProducts,
    resetActiveListState,
  } = useListItems();

  const returnToHome = useCallback(() => {
    closeBottomSheet();
    resetActiveListState();
    setActiveRoute("home");
    navigation.navigate("home");
  }, [closeBottomSheet, resetActiveListState, setActiveRoute, navigation]);

  useEffect(() => {
    loadListProducts();
    return () => {
      // Ensure full list totals are restored if unmounted (e.g. hardware back button)
      resetActiveListState();
    };
  }, []);

  useEffect(() => {
    if (isFocused) {
      wasFocusedRef.current = true;
    } else if (wasFocusedRef.current) {
      // Screen lost focus (e.g. Android native back gesture): restore full list totals
      wasFocusedRef.current = false;
      resetActiveListState();
    }
  }, [isFocused, resetActiveListState]);

  useEffect(() => {
    if (!isFocused || !activeList) return;
    registerDefaultBottomSheetContent(
      <AddListItemsForm
        buttonText="add"
        list={activeList}
        onClose={closeBottomSheet}
      />,
      "add"
    );
  }, [
    isFocused,
    activeList?.uuid,
    registerDefaultBottomSheetContent,
    closeBottomSheet,
  ]);

  useEffect(() => {
    if (!isFocused) return;

    setHeaderOptions({
      left: (
        <TouchableHighlight
          underlayColor={colors.primary}
          style={{ marginLeft: 20, marginRight: 10 }}
          onPress={returnToHome}
        >
          <FontAwesome name="angle-left" size={35} color={colors.onPrimary} />
        </TouchableHighlight>
      ),
      name: <Title color={colors.onPrimary}>{activeList?.name}</Title>,
      right: (
        <ContainerCP>
          <CircleProgress
            textColor={colors.onPrimary}
            activeStrokeColor={colors.onPrimary}
            circleBackgroundColor={colors.primary}
            progress={activeList?.totalWithoutAmount ?? 0}
            total={activeList?.totalUn ?? 0}
            size={24}
          />
        </ContainerCP>
      ),
    });
  }, [
    isFocused,
    activeList?.uuid,
    activeList?.name,
    activeList?.totalWithoutAmount,
    activeList?.totalUn,
    colors.primary,
    colors.onPrimary,
    returnToHome,
    setHeaderOptions,
  ]);

  if (!hasVisibleItems) {
    return <EmptyState message={I18n.t("noItemsInTheList")} />;
  }

  return (
    <ListItemsView
      products={products}
      tagFilter={tagFilter}
      listTags={activeList?.tags ?? []}
      colors={colors}
    />
  );
});

export default ListItemsPage;
