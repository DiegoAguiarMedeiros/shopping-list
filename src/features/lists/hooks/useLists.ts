import { useCallback } from "react";
import UUIDGenerator from "react-native-uuid";
import { useStores } from "src/context/StoreContext";
import type { IList } from "src/types";

export const useLists = () => {
  const { ListRepository, ProductRepository } = useStores();

  const createList = useCallback(
    (name: string) => {
      const newItem: IList = {
        uuid: String(UUIDGenerator.v4()),
        name,
        tags: [],
        items: [],
        createAt: new Date().getTime(),
      };
      ListRepository.addItem(newItem);
    },
    [ListRepository]
  );

  const editList = useCallback(
    (uuid: string, name: string) => {
      if (name) ListRepository.editItem(uuid, name);
    },
    [ListRepository]
  );

  const copyList = useCallback(
    (uuid: string, name: string) => {
      if (name) ListRepository.copyItem(uuid, name);
    },
    [ListRepository]
  );

  const deleteList = useCallback(
    (uuid: string) => {
      ListRepository.removeItem(uuid);
    },
    [ListRepository]
  );

  const archiveList = useCallback(
    (uuid: string) => {
      ProductRepository.generateLastPrices(uuid);
      ListRepository.archiveList(uuid);
    },
    [ListRepository, ProductRepository]
  );

  const activateList = useCallback(
    (uuid: string) => {
      ListRepository.setListActive(uuid);
      ProductRepository.load();
    },
    [ListRepository, ProductRepository]
  );

  return {
    lists: ListRepository.lists,
    hasLists: ListRepository.lists.length > 0,
    createList,
    editList,
    copyList,
    deleteList,
    archiveList,
    activateList,
  };
};
