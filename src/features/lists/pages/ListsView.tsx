import React from "react";
import { ListsDisplay, type ListsDisplayProps } from "../components";

export type ListsViewProps = ListsDisplayProps;

export const ListsView = ({ lists }: ListsViewProps) => (
  <ListsDisplay lists={lists} />
);

export default ListsView;
