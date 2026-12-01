import React, { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useLayout } from "src/context/LayoutContext";
import { EmptyState } from "src/shared/ui";
import { ListForm } from "../components";
import { useLists } from "../hooks";
import { ListsView } from "./ListsView";

export const ListsPage = observer(() => {
  const isFocused = useIsFocused();
  const { registerDefaultBottomSheetContent, closeBottomSheet } = useLayout();
  const { lists, hasLists } = useLists();

  useEffect(() => {
    if (!isFocused) return;
    registerDefaultBottomSheetContent(
      <ListForm
        action="addList"
        buttonText="add"
        onClose={closeBottomSheet}
      />,
      "add"
    );
  }, [isFocused, registerDefaultBottomSheetContent, closeBottomSheet]);

  if (!hasLists) {
    return <EmptyState message={I18n.t("noListCreated")} />;
  }

  return <ListsView lists={lists} />;
});

export default ListsPage;
