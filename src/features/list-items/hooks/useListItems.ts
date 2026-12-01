import { useCallback } from "react";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";

export const useListItems = () => {
  const { ListRepository, ProductRepository, TagRepository, ConfigRepository } =
    useStores();

  const recalculateTotals = useCallback(() => {
    ProductRepository.load();
    ProductRepository.recalculateActiveListTotals();
  }, [ProductRepository]);

  const resetActiveListState = useCallback(() => {
    if (ListRepository.listActive) {
      ProductRepository.setTagFilter(I18n.t("all"));
      ListRepository.setListActiveNull();
    }
  }, [ListRepository, ProductRepository]);

  const hasVisibleItems =
    ProductRepository.products.length > 0 ||
    (Boolean(TagRepository.tagFilter) &&
      TagRepository.tagFilter !== I18n.t("all"));

  return {
    activeList: ListRepository.listActive,
    products: ProductRepository.products,
    tagFilter: TagRepository.tagFilter,
    colors: ConfigRepository.color,
    hasVisibleItems,
    loadListProducts: () => ProductRepository.load(),
    recalculateTotals,
    resetActiveListState,
  };
};
