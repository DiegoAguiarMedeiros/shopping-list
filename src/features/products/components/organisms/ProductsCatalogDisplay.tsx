import React, { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { useLayout } from "src/context/LayoutContext";
import type { IProduct, ITag } from "src/types";
import { ConfirmModal, Container, ContainerInner } from "src/shared/ui";
import {
  CategoryAccordionHeader,
  CategoryForm,
  EmptyCategoryItem,
} from "src/features/categories";
import { ProductCatalogCard } from "../molecules";
import { ProductForm } from "./ProductForm";

export interface ProductsCatalogDisplayProps {
  products: IProduct[];
  search?: string;
}

type CategoryGroup = { tag: ITag; products: IProduct[] };
type ProductListItem =
  | { type: "category"; group: CategoryGroup }
  | { type: "product"; product: IProduct }
  | { type: "empty-category"; tag: ITag }
  | { type: "divider"; id: string };

export const ProductsCatalogDisplay = observer(
  ({ products, search = "" }: ProductsCatalogDisplayProps) => {
    const { TagRepository, ProductRepository, ConfigRepository } = useStores();
    const { openBottomSheet, closeBottomSheet } = useLayout();

    const [expandedCategories, setExpandedCategories] = useState<
      Record<string, boolean>
    >({});
    const [categoryToDelete, setCategoryToDelete] = useState<{
      tag: ITag;
      hasProducts: boolean;
    } | null>(null);

    const handleEditCategory = useCallback(
      (tag: ITag) => {
        openBottomSheet(
          <CategoryForm
            action="editTag"
            buttonText="edit"
            tag={tag}
            onClose={closeBottomSheet}
          />,
          "addCategory"
        );
      },
      [openBottomSheet, closeBottomSheet]
    );

    const handleEditProduct = useCallback(
      (product: IProduct) => {
        openBottomSheet(
          <ProductForm
            action="editList"
            buttonText="edit"
            items={product}
            onClose={closeBottomSheet}
          />,
          "edit"
        );
      },
      [openBottomSheet, closeBottomSheet]
    );

    const handleDeleteProduct = useCallback(
      (product: IProduct) => {
        ProductRepository.removeItem(product.uuid);
        TagRepository.decreaseProductQTD(product.tag);
      },
      [ProductRepository, TagRepository]
    );

    const handleRequestDeleteCategory = useCallback(
      (tag: ITag) => {
        const hasProducts = ProductRepository.products.some(
          (product) => product.tag === tag.uuid || product.tag === tag.name
        );
        setCategoryToDelete({ tag, hasProducts });
      },
      [ProductRepository]
    );

    const handleConfirmDeleteCategory = useCallback(() => {
      if (!categoryToDelete) return;
      const { tag, hasProducts } = categoryToDelete;
      if (hasProducts) {
        ProductRepository.removeItemsByTag(tag.uuid, tag.name);
      }
      TagRepository.removeItem(tag.uuid);
      setExpandedCategories((prev) => {
        const next = { ...prev };
        delete next[tag.uuid];
        return next;
      });
      setCategoryToDelete(null);
    }, [categoryToDelete, ProductRepository, TagRepository]);

    const handleCancelDeleteCategory = useCallback(() => {
      setCategoryToDelete(null);
    }, []);

    const toggleCategory = useCallback((tagUuid: string) => {
      setExpandedCategories((prev) => ({
        ...prev,
        [tagUuid]: !prev[tagUuid],
      }));
    }, []);

    const categoryGroups = useMemo<CategoryGroup[]>(() => {
      const groupsById = new Map<string, CategoryGroup>();
      const tagIdsByName = new Map<string, string>();
      TagRepository.tags.forEach((tag) => {
        groupsById.set(tag.uuid, { tag, products: [] });
        tagIdsByName.set(tag.name, tag.uuid);
      });

      const uncategorizedProducts: IProduct[] = [];
      products.forEach((product) => {
        const tagId = groupsById.has(product.tag)
          ? product.tag
          : tagIdsByName.get(product.tag);
        const group = tagId ? groupsById.get(tagId) : undefined;
        if (group) group.products.push(product);
        else uncategorizedProducts.push(product);
      });

      const result = Array.from(groupsById.values());
      if (uncategorizedProducts.length > 0) {
        result.push({
          tag: {
            uuid: "uncategorized",
            name: I18n.t("noCategories") || "Sem Categoria",
            productsQTD: uncategorizedProducts.length,
          },
          products: uncategorizedProducts,
        });
      }
      return search.trim() === ""
        ? result
        : result.filter((group) => group.products.length > 0);
    }, [products, TagRepository.tags, search]);

    const listItems = useMemo<ProductListItem[]>(() => {
      const result: ProductListItem[] = [];
      categoryGroups.forEach((group, index) => {
        result.push({ type: "category", group });
        if (expandedCategories[group.tag.uuid]) {
          if (group.products.length > 0) {
            group.products.forEach((product) =>
              result.push({ type: "product", product })
            );
          } else {
            result.push({ type: "empty-category", tag: group.tag });
          }
        }
        if (index < categoryGroups.length - 1) {
          result.push({ type: "divider", id: group.tag.uuid });
        }
      });
      return result;
    }, [categoryGroups, expandedCategories]);

    const colors = useMemo(
      () => ({
        background: ConfigRepository.color.backgroundPrimary,
        text: ConfigRepository.color.text,
        textSecondary: ConfigRepository.color.textSecondary,
        primary: ConfigRepository.color.primary,
        white: ConfigRepository.color.white,
        swipeIcon: ConfigRepository.color.swipeIcon,
        swipeRipple: ConfigRepository.color.swipeIconUnderlay,
        divider:
          ConfigRepository.color.itemListBackgroundBorder ||
          "rgba(255, 255, 255, 0.1)",
      }),
      [ConfigRepository.color]
    );

    const renderItem = useCallback<ListRenderItem<ProductListItem>>(
      ({ item }) => {
        switch (item.type) {
          case "category":
            return (
              <CategoryAccordionHeader
                tag={item.group.tag}
                productCount={item.group.products.length}
                isExpanded={Boolean(expandedCategories[item.group.tag.uuid])}
                backgroundColor={colors.background}
                textColor={colors.text}
                primaryColor={colors.primary}
                badgeTextColor={colors.white}
                swipeIconColor={colors.swipeIcon}
                swipeRippleColor={colors.swipeRipple}
                onToggle={toggleCategory}
                onEdit={handleEditCategory}
                onDelete={handleRequestDeleteCategory}
              />
            );
          case "product":
            return (
              <View style={{ width: "100%", paddingHorizontal: 16 }}>
                <ProductCatalogCard
                  item={item.product}
                  onEdit={handleEditProduct}
                  onDelete={handleDeleteProduct}
                />
              </View>
            );
          case "empty-category":
            return <EmptyCategoryItem textColor={colors.textSecondary} />;
          case "divider":
            return (
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.divider,
                  marginTop: 8,
                  width: "100%",
                }}
              />
            );
        }
      },
      [
        colors,
        expandedCategories,
        handleDeleteProduct,
        handleEditCategory,
        handleEditProduct,
        handleRequestDeleteCategory,
        toggleCategory,
      ]
    );

    return (
      <Container background={colors.background} style={{ paddingTop: 0 }}>
        <ContainerInner background={colors.background}>
          <FlashList
            style={{
              flex: 1,
              width: "100%",
              backgroundColor: colors.background,
            }}
            contentContainerStyle={{
              width: "100%",
              paddingVertical: 8,
              paddingBottom: 250,
            }}
            keyboardShouldPersistTaps="handled"
            data={listItems}
            renderItem={renderItem}
            keyExtractor={(item) => {
              if (item.type === "category")
                return `category-${item.group.tag.uuid}`;
              if (item.type === "product")
                return `product-${item.product.uuid}`;
              if (item.type === "empty-category")
                return `empty-category-${item.tag.uuid}`;
              return `divider-${item.id}`;
            }}
            getItemType={(item) => item.type}
          />
        </ContainerInner>
        <ConfirmModal
          visible={categoryToDelete !== null}
          title={I18n.t("deleteCategoryTitle")}
          message={
            categoryToDelete
              ? I18n.t(
                  categoryToDelete.hasProducts
                    ? "deleteCategoryWithProductsConfirmation"
                    : "deleteCategoryConfirmation",
                  { name: categoryToDelete.tag.name }
                )
              : ""
          }
          confirmText={I18n.t("delete")}
          cancelText={I18n.t("cancel")}
          destructive
          onCancel={handleCancelDeleteCategory}
          onConfirm={handleConfirmDeleteCategory}
        />
      </Container>
    );
  }
);

export default ProductsCatalogDisplay;
