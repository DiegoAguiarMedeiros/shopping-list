import React from "react";
import {
  ArchivedListsDisplay,
  type ArchivedListsDisplayProps,
} from "../components";

export type HistoryViewProps = ArchivedListsDisplayProps;

export const HistoryView = ({ lists }: HistoryViewProps) => (
  <ArchivedListsDisplay lists={lists} />
);

export default HistoryView;
