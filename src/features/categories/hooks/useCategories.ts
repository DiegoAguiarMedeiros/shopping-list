import { useCallback } from "react";
import UUIDGenerator from "react-native-uuid";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import type { ITag } from "src/types";

export const useCategories = () => {
  const { TagRepository, ProductRepository } = useStores();

  const addCategory = useCallback(
    (name: string) => {
      if (!name) return;
      const newTag: ITag = {
        uuid: String(UUIDGenerator.v4()),
        name,
        productsQTD: 0,
      };
      TagRepository.addItem(newTag);
    },
    [TagRepository]
  );

  const editCategory = useCallback(
    (uuid: string, name: string) => {
      if (!name) return;
      TagRepository.editItem(uuid, name);
    },
    [TagRepository]
  );

  const deleteCategory = useCallback(
    (tag: ITag, deleteAssociatedProducts: boolean) => {
      if (deleteAssociatedProducts) {
        ProductRepository.removeItemsByTag(tag.uuid, tag.name);
      }
      TagRepository.removeItem(tag.uuid);
    },
    [ProductRepository, TagRepository]
  );

  const selectCategoryFilter = useCallback(
    (tagName: string) => {
      ProductRepository.setTagFilter(tagName);
    },
    [ProductRepository]
  );

  const resetCategoryFilter = useCallback(() => {
    TagRepository.setTagAcitveNull();
    TagRepository.setTagFilter(I18n.t("all"));
  }, [TagRepository]);

  return {
    tags: TagRepository.tags,
    tagFilter: TagRepository.tagFilter,
    getCategoryById: (uuid: string) => TagRepository.getItem(uuid),
    getTagsForSelect: () => TagRepository.getTagToSelect(),
    addCategory,
    editCategory,
    deleteCategory,
    selectCategoryFilter,
    resetCategoryFilter,
  };
};
