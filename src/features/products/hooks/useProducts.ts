import { useCallback, useDeferredValue, useEffect, useMemo } from "react";
import { useIsFocused } from "@react-navigation/native";
import { I18n } from "src/locales";
import { LANG_FILTER_ALL } from "src/theme";
import { useStores } from "src/context/StoreContext";
import { useLayout } from "src/context/LayoutContext";

export const useProducts = () => {
  const { ListRepository, ProductRepository, TagRepository } = useStores();
  const { productSearch } = useLayout();
  const isFocused = useIsFocused();
  const deferredSearch = useDeferredValue(productSearch);

  useEffect(() => {
    if (!isFocused) return;

    const hadActiveList = ListRepository.listActive !== null;
    const hadActiveTag = TagRepository.tagActive !== null;
    const hadCustomFilter = !LANG_FILTER_ALL.includes(TagRepository.tagFilter);

    if (hadActiveList) ListRepository.setListActiveNull();
    if (hadActiveTag) TagRepository.setTagAcitveNull();
    if (hadCustomFilter) TagRepository.setTagFilter(I18n.t("all"));

    if (
      hadActiveList ||
      hadActiveTag ||
      hadCustomFilter ||
      ProductRepository.products.length !==
        ProductRepository.getAllItemsMap().length
    ) {
      ProductRepository.load();
    }
  }, [isFocused, ListRepository, ProductRepository, TagRepository]);

  const filteredProducts = useMemo(() => {
    const trimmed = deferredSearch.trim();
    if (!trimmed) return ProductRepository.products;
    const term = trimmed.toLowerCase();
    return ProductRepository.products.filter((product) =>
      product.name.toLowerCase().includes(term)
    );
  }, [ProductRepository.products, deferredSearch]);

  const deleteProduct = useCallback(
    (uuid: string, tagUuid: string) => {
      ProductRepository.removeItem(uuid);
      TagRepository.decreaseProductQTD(tagUuid);
    },
    [ProductRepository, TagRepository]
  );

  const hasProducts = ProductRepository.products.length > 0;
  const hasTags = TagRepository.tags.length > 0;

  return {
    products: filteredProducts,
    allProducts: ProductRepository.products,
    tags: TagRepository.tags,
    search: deferredSearch,
    hasCatalogContent: hasProducts || hasTags,
    deleteProduct,
  };
};
