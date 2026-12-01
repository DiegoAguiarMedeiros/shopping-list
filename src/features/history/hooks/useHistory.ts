import { useCallback } from "react";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";

export const useHistory = () => {
  const { ListRepository, ProductRepository, TagRepository, ConfigRepository } =
    useStores();

  const openArchivedList = useCallback(
    (uuid: string) => {
      ListRepository.setListActive(uuid);
      TagRepository.setTagAcitveNull();
      ProductRepository.load();
    },
    [ListRepository, ProductRepository, TagRepository]
  );

  const deleteArchivedList = useCallback(
    (uuid: string) => {
      ListRepository.removeItemArchived(uuid);
    },
    [ListRepository]
  );

  const resetArchivedActiveList = useCallback(() => {
    if (ListRepository.listActive) {
      ProductRepository.setTagFilter(I18n.t("all"));
      ListRepository.setListActiveNull();
    }
  }, [ListRepository, ProductRepository]);

  return {
    archivedLists: ListRepository.listsArchived,
    hasArchivedLists: ListRepository.listsArchived.length > 0,
    activeList: ListRepository.listActive,
    archivedProducts: ProductRepository.products,
    colors: ConfigRepository.color,
    openArchivedList,
    deleteArchivedList,
    resetArchivedActiveList,
  };
};
