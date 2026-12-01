import React from "react";
import type { colorTheme } from "src/theme";
import type { IProduct } from "src/types";
import { SubHeader } from "src/shared/ui";
import { CategoryFilterChips } from "src/features/categories";
import { ListItemsDisplay } from "../components";

export interface ListItemsViewProps {
  products: IProduct[];
  tagFilter: string;
  listTags: string[];
  colors: colorTheme;
}

export const ListItemsView = ({
  products,
  tagFilter,
  listTags,
  colors,
}: ListItemsViewProps) => (
  <>
    {Array.isArray(listTags) && listTags.length > 1 && (
      <SubHeader
        background={colors.backgroundPrimary}
        bottom={
          products.length > 0 ? (
            <CategoryFilterChips filter={tagFilter} tags={listTags} />
          ) : null
        }
      />
    )}
    <ListItemsDisplay lists={products} tagRepository={tagFilter} />
  </>
);

export default ListItemsView;
