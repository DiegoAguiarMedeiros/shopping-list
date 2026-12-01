import React, { useCallback, useEffect } from "react";
import { TouchableHighlight } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useLayout } from "src/context/LayoutContext";
import { CircleProgress, ContainerCP, EmptyState, Title } from "src/shared/ui";
import { useHistory } from "../hooks";
import { ArchivedItemsView } from "./ArchivedItemsView";

export const ArchivedItemsPage = observer(() => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const { closeBottomSheet, setHeaderOptions, setActiveRoute } = useLayout();
  const { activeList, archivedProducts, colors, resetArchivedActiveList } =
    useHistory();

  const returnToHistory = useCallback(() => {
    closeBottomSheet();
    resetArchivedActiveList();
    setActiveRoute("history");
    navigation.navigate("history");
  }, [closeBottomSheet, resetArchivedActiveList, setActiveRoute, navigation]);

  useEffect(() => {
    if (!isFocused) return;

    setHeaderOptions({
      left: (
        <TouchableHighlight
          underlayColor={colors.primary}
          style={{ marginLeft: 20, marginRight: 10 }}
          onPress={returnToHistory}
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
    returnToHistory,
    setHeaderOptions,
  ]);

  if (archivedProducts.length === 0) {
    return <EmptyState message={I18n.t("noItemsInTheList")} />;
  }

  return <ArchivedItemsView lists={archivedProducts} />;
});

export default ArchivedItemsPage;
