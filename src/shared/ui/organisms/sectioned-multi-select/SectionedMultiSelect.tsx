import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Modal,
  StyleSheet,
  TextInput,
  type TextInputKeyPressEvent,
  TouchableOpacity,
  View,
} from "react-native";
import { FlashList, type ListRenderItem } from "@shopify/flash-list";
import { FontAwesome } from "@expo/vector-icons";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { formatInput } from "src/shared/utils";
import type { IProductTiny, ITagsProductsMultiSelect } from "src/types";
import { SubTitle, Text, Title2 } from "../../atoms";
import { QuantitySelector } from "../../molecules";

export interface SectionedMultiSelectProps {
  items: ITagsProductsMultiSelect[];
  selectedItems: string[];
  onValueChange: (itemValue: string[]) => void;
  onQuantitiesChange?: (quantities: Record<string, string>) => void;
  onFocus?: () => void;
}

type FlatModalRow =
  | { type: "category"; category: ITagsProductsMultiSelect; isCollapsed: boolean }
  | { type: "product"; product: IProductTiny };

type CategoryRowProps = {
  category: ITagsProductsMultiSelect;
  isCollapsed: boolean;
  color: string;
  onToggle: (categoryId: string) => void;
};

const CategoryRow = React.memo(
  ({ category, isCollapsed, color, onToggle }: CategoryRowProps) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.categoryHeader}
      onPress={() => onToggle(category.id)}
    >
      <SubTitle color={color} style={{ flex: 1 }}>
        {category.name}
      </SubTitle>
      <FontAwesome
        name={isCollapsed ? "angle-down" : "angle-up"}
        size={22}
        color={color}
      />
    </TouchableOpacity>
  )
);

type ProductRowProps = {
  product: IProductTiny;
  isSelected: boolean;
  quantity: string;
  colors: {
    border: string;
    primary: string;
    text: string;
    textSecondary: string;
    quantityBackground: string;
  };
  onToggle: (productId: string) => void;
  onQuantityDelta: (productId: string, delta: number) => void;
  onQuantityChange: (productId: string, value: string) => void;
  onDecimalInputChange: (
    event: TextInputKeyPressEvent,
    productId: string
  ) => void;
};

const ProductRow = React.memo(
  ({
    product,
    isSelected,
    quantity,
    colors,
    onToggle,
    onQuantityDelta,
    onQuantityChange,
    onDecimalInputChange,
  }: ProductRowProps) => {
    const handleDecrement = useCallback(
      () => onQuantityDelta(product.id, -1),
      [onQuantityDelta, product.id]
    );
    const handleIncrement = useCallback(
      () => onQuantityDelta(product.id, 1),
      [onQuantityDelta, product.id]
    );
    const handleChangeText = useCallback(
      (value: string) => onQuantityChange(product.id, value),
      [onQuantityChange, product.id]
    );
    const handleDecimal = useCallback(
      (event: TextInputKeyPressEvent) =>
        onDecimalInputChange(event, product.id),
      [onDecimalInputChange, product.id]
    );

    return (
      <View style={[styles.productRow, { borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.productCheckTouch}
          onPress={() => onToggle(product.id)}
        >
          <FontAwesome
            name={isSelected ? "check-square" : "square-o"}
            size={22}
            color={isSelected ? colors.primary : colors.textSecondary}
          />
          <Text color={isSelected ? colors.text : colors.textSecondary}>
            {product.name}
          </Text>
        </TouchableOpacity>

        {isSelected ? (
          <QuantitySelector
            value={quantity}
            onDecrement={handleDecrement}
            onIncrement={handleIncrement}
            onChangeText={handleChangeText}
            type={quantity.includes(".")}
            handleDecimalInputChange={handleDecimal}
            TextInputBackgoundColor={colors.quantityBackground}
          />
        ) : null}
      </View>
    );
  }
);

export const SectionedMultiSelect = ({
  items,
  selectedItems,
  onValueChange,
  onQuantitiesChange,
  onFocus,
}: SectionedMultiSelectProps) => {
  const { ConfigRepository } = useStores();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const [tempSelected, setTempSelected] = useState<Set<string>>(
    () => new Set(selectedItems || [])
  );
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    setTempSelected(new Set(selectedItems || []));
  }, [selectedItems]);

  const handleOpenModal = () => {
    if (onFocus) onFocus();
    const initialSet = new Set(selectedItems || []);
    setTempSelected(initialSet);
    if (initialSet.size === 0) {
      setQuantities({});
    }
    setSearchQuery("");
    setCollapsedCategories(
      items.reduce<Record<string, boolean>>((categories, category) => {
        categories[category.id] = true;
        return categories;
      }, {})
    );
    setModalVisible(true);
  };

  const toggleCategory = useCallback((catId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  }, []);

  const toggleSelectProduct = useCallback((productId: string) => {
    setTempSelected((prev) => {
      const next = new Set(prev);
      const willBeSelected = !next.has(productId);
      if (willBeSelected) {
        next.add(productId);
        setQuantities((qPrev) =>
          qPrev[productId] ? qPrev : { ...qPrev, [productId]: "1" }
        );
      } else {
        next.delete(productId);
        setQuantities((qPrev) => {
          if (!(productId in qPrev)) return qPrev;
          const nextQ = { ...qPrev };
          delete nextQ[productId];
          return nextQ;
        });
      }
      return next;
    });
  }, []);

  const selectProduct = useCallback((productId: string) => {
    setTempSelected((prev) => {
      if (prev.has(productId)) return prev;
      const next = new Set(prev);
      next.add(productId);
      return next;
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: string, delta: number) => {
      setQuantities((prev) => {
        const current = Number(prev[productId] || "1");
        const next = Math.max(1, current + delta);
        return { ...prev, [productId]: String(next) };
      });
      selectProduct(productId);
    },
    [selectProduct]
  );

  const handleDecimalInputChange = useCallback(
    (event: TextInputKeyPressEvent, productId: string) => {
      const { key } = event.nativeEvent;
      const isValidKey = /^[\d.]$/.test(key) || key === "Backspace";
      if (!isValidKey) return;

      setQuantities((prev) => {
        const number = prev[productId] || "1";
        const formatedNumber =
          key === "Backspace"
            ? formatInput(number.slice(0, -1))
            : formatInput(number + key);
        return { ...prev, [productId]: formatedNumber };
      });

      selectProduct(productId);
    },
    [selectProduct]
  );

  const setDirectQuantity = useCallback(
    (productId: string, val: string) => {
      setQuantities((prev) => ({
        ...prev,
        [productId]: val === "" ? "1" : val,
      }));
      selectProduct(productId);
    },
    [selectProduct]
  );

  const quantityColors = useMemo(
    () => ({
      border: ConfigRepository.color.itemListBackgroundBorder,
      primary: ConfigRepository.color.primary,
      text: ConfigRepository.color.text,
      textSecondary: ConfigRepository.color.textSecondary,
      quantityBackground: ConfigRepository.color.itemListItemOpenBackground,
    }),
    [ConfigRepository.color]
  );

  const flatRows = useMemo<FlatModalRow[]>(() => {
    const normalizedSearch = deferredSearch.trim().toLowerCase();
    const isSearching = normalizedSearch.length > 0;
    const rows: FlatModalRow[] = [];

    items.forEach((category) => {
      const matchingProducts = isSearching
        ? category.children.filter((p) =>
            p.name.toLowerCase().includes(normalizedSearch)
          )
        : category.children;

      if (matchingProducts.length === 0) return;

      const isCollapsed = isSearching
        ? false
        : Boolean(collapsedCategories[category.id]);

      rows.push({
        type: "category",
        category,
        isCollapsed,
      });

      if (!isCollapsed) {
        matchingProducts.forEach((product) => {
          rows.push({ type: "product", product });
        });
      }
    });

    return rows;
  }, [items, deferredSearch, collapsedCategories]);

  const renderFlatRow = useCallback<ListRenderItem<FlatModalRow>>(
    ({ item }) => {
      if (item.type === "category") {
        return (
          <CategoryRow
            category={item.category}
            isCollapsed={item.isCollapsed}
            color={ConfigRepository.color.text}
            onToggle={toggleCategory}
          />
        );
      }

      return (
        <ProductRow
          product={item.product}
          isSelected={tempSelected.has(item.product.id)}
          quantity={quantities[item.product.id] || "1"}
          colors={quantityColors}
          onToggle={toggleSelectProduct}
          onQuantityDelta={updateQuantity}
          onQuantityChange={setDirectQuantity}
          onDecimalInputChange={handleDecimalInputChange}
        />
      );
    },
    [
      ConfigRepository.color.text,
      handleDecimalInputChange,
      quantities,
      quantityColors,
      setDirectQuantity,
      tempSelected,
      toggleCategory,
      toggleSelectProduct,
      updateQuantity,
    ]
  );

  const handleConfirm = () => {
    const confirmedIds = Array.from(tempSelected);
    onValueChange(confirmedIds);
    if (onQuantitiesChange) {
      const cleanQuantities: Record<string, string> = {};
      confirmedIds.forEach((id) => {
        cleanQuantities[id] = quantities[id] || "1";
      });
      onQuantitiesChange(cleanQuantities);
    }
    setModalVisible(false);
  };

  const handleCancel = () => {
    setSearchQuery("");
    setModalVisible(false);
  };

  const getToggleText = () => {
    if (tempSelected.size === 0) {
      return I18n.t("selectProduct") || "Selecione o produto";
    }
    return `${tempSelected.size} ${I18n.t("selectedProduct") || "produto(s) selecionado(s)"}`;
  };

  return (
    <View style={styles.outerContainer}>
      <TouchableOpacity
        style={[
          styles.selectToggle,
          { backgroundColor: ConfigRepository.color.itemListBackground },
        ]}
        onPress={handleOpenModal}
      >
        <Text color={ConfigRepository.color.text}>{getToggleText()}</Text>
        <FontAwesome
          name="angle-down"
          size={20}
          color={ConfigRepository.color.text}
        />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: ConfigRepository.color.backgroundPrimary },
            ]}
          >
            <View style={styles.modalHeader}>
              <Title2 color={ConfigRepository.color.text}>
                {I18n.t("selectProduct") || "Selecione os produtos"}
              </Title2>
            </View>

            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: ConfigRepository.color.itemListBackground,
                  borderColor: ConfigRepository.color.itemListBackgroundBorder,
                },
              ]}
            >
              <FontAwesome
                name="search"
                size={16}
                color={ConfigRepository.color.textSecondary}
              />
              <TextInput
                style={[
                  styles.searchInput,
                  { color: ConfigRepository.color.text },
                ]}
                placeholder={I18n.t("search")}
                placeholderTextColor={ConfigRepository.color.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <FontAwesome
                    name="times-circle"
                    size={18}
                    color={ConfigRepository.color.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.modalBody}>
              {flatRows.length > 0 ? (
                <FlashList
                  data={flatRows}
                  renderItem={renderFlatRow}
                  keyboardShouldPersistTaps="handled"
                  keyExtractor={(item) =>
                    item.type === "category"
                      ? `cat-${item.category.id}`
                      : `prod-${item.product.id}`
                  }
                  getItemType={(item) => item.type}
                  contentContainerStyle={{ paddingBottom: 20 }}
                />
              ) : (
                <Text color={ConfigRepository.color.textSecondary}>
                  {I18n.t("noProducts") || "Nenhum produto disponível"}
                </Text>
              )}
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  { backgroundColor: ConfigRepository.color.alert },
                ]}
                onPress={handleCancel}
              >
                <FontAwesome name="times" size={18} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmBtn,
                  { backgroundColor: ConfigRepository.color.primary },
                ]}
                onPress={handleConfirm}
              >
                <Text color={ConfigRepository.color.onPrimary}>
                  {I18n.t("add") || "Adicionar"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
  },
  selectToggle: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "92%",
    height: "90%",
    borderRadius: 16,
    padding: 16,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 42,
    marginTop: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  modalBody: {
    flex: 1,
    marginVertical: 12,
  },
  categoryHeader: {
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    paddingVertical: 12,
    paddingRight: 5,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.08)",
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
  },
  productCheckTouch: {
    gap: 5,
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  modalFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  cancelBtn: {
    width: 50,
    height: 45,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmBtn: {
    flex: 1,
    height: 45,
    borderRadius: 10,
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default SectionedMultiSelect;
