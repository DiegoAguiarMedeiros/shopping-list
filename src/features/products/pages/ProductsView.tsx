import React from "react";
import {
  ProductsCatalogDisplay,
  type ProductsCatalogDisplayProps,
} from "../components";

export type ProductsViewProps = ProductsCatalogDisplayProps;

export const ProductsView = (props: ProductsViewProps) => (
  <ProductsCatalogDisplay {...props} />
);

export default ProductsView;
