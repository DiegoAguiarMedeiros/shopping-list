import React from "react";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { EmptyState } from "src/shared/ui";
import { useProducts } from "../hooks";
import { ProductsView } from "./ProductsView";

export const ProductsPage = observer(() => {
  const { products, search, hasCatalogContent } = useProducts();

  if (!hasCatalogContent) {
    return <EmptyState message={I18n.t("noProducts")} />;
  }

  return <ProductsView products={products} search={search} />;
});

export default ProductsPage;
