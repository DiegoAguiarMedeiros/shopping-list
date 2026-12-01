import React from "react";
import {
  ArchivedItemsDisplay,
  type ArchivedItemsDisplayProps,
} from "../components";

export type ArchivedItemsViewProps = ArchivedItemsDisplayProps;

export const ArchivedItemsView = ({ lists }: ArchivedItemsViewProps) => (
  <ArchivedItemsDisplay lists={lists} />
);

export default ArchivedItemsView;
