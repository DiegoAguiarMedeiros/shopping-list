import React from "react";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { EmptyState } from "src/shared/ui";
import { useHistory } from "../hooks";
import { HistoryView } from "./HistoryView";

export const HistoryPage = observer(() => {
  const { archivedLists, hasArchivedLists } = useHistory();

  if (!hasArchivedLists) {
    return <EmptyState message={I18n.t("noArchivedLists")} />;
  }

  return <HistoryView lists={archivedLists} />;
});

export default HistoryPage;
