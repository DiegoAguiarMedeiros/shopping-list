import { action, makeAutoObservable, observable, runInAction } from "mobx";
import { I18n } from "src/locales";
import { LANG_FILTER_ALL } from "src/theme";
import {
  type IMMKVStorage,
  type IToast,
  storageMMKV,
  toastService,
} from "src/shared/services";
import {
  formatMoney,
  type ISortArrayOfObjects,
  sortArrayOfObjects,
} from "src/shared/utils";
import type {
  IAmount,
  IProduct,
  IProductTiny,
  ITagsProductsMultiSelect,
} from "src/types";
import {
  type ITagRepository,
  tagRepository,
} from "src/features/categories/store";
import {
  type IListRepository,
  listRepository,
} from "src/features/lists/store";
import {
  type IAmountRepository,
  amountRepository,
} from "src/features/list-items/store";
import {
  type IConfigRepository,
  configRepository,
} from "src/features/settings/store";
import type { IProductRepository } from "./IProductRepository";

const PRODUCT_STORAGE_KEY = "SLSHOPPINGPRODUCT";

class ProductRepository implements IProductRepository {
  products: IProduct[] = [];
  tagRepository: ITagRepository;
  listRepository: IListRepository;
  configRepository: IConfigRepository;
  amountRepository: IAmountRepository;
  langFilterAll: string[] = [];
  sortArrayOfObjects: ISortArrayOfObjects;
  storageMMKV: IMMKVStorage;
  toast: IToast;

  private catalogById = new Map<string, IProduct>();
  private sortedCatalogCache: IProduct[] | null = null;
  private hydrated = false;

  constructor(
    tagsRepo: ITagRepository,
    listsRepo: IListRepository,
    configRepo: IConfigRepository,
    amountsRepo: IAmountRepository,
    storage: IMMKVStorage,
    sorter: ISortArrayOfObjects,
    filterAllLabels: string[],
    toast: IToast
  ) {
    this.toast = toast;
    this.tagRepository = tagsRepo;
    this.listRepository = listsRepo;
    this.configRepository = configRepo;
    this.amountRepository = amountsRepo;
    this.storageMMKV = storage;
    this.langFilterAll = filterAllLabels;
    this.sortArrayOfObjects = sorter;
    makeAutoObservable<
      ProductRepository,
      "catalogById" | "hydrated" | "sortedCatalogCache"
    >(this, {
      products: observable.ref,
      load: action.bound,
      setTagFilter: action.bound,
      recalculateActiveListTotals: action.bound,
      catalogById: false,
      sortedCatalogCache: false,
      hydrated: false,
    });
    this.hydrateFromStorage();
    this.load();
  }

  private hydrateFromStorage(): void {
    this.catalogById.clear();
    this.sortedCatalogCache = null;
    try {
      const jsonData = this.storageMMKV.get(PRODUCT_STORAGE_KEY);
      const uuids: string[] = jsonData ? JSON.parse(jsonData) : [];
      uuids.forEach((uuid) => {
        const raw = this.storageMMKV.get(uuid);
        if (raw) {
          const parsed: IProduct = JSON.parse(raw);
          this.catalogById.set(uuid, { ...parsed, amount: [] });
        }
      });
      this.hydrated = true;
    } catch (error) {
      console.error("Failed to hydrate products:", error);
    }
  }

  private buildListProductInstance(base: IProduct, listUuid: string): IProduct {
    const amounts = this.amountRepository.getAllItems(`${listUuid}-${base.uuid}`);
    const total =
      amounts.length > 0 ? formatMoney(this.getTotal(amounts)) : "0,00";
    return {
      ...base,
      amount: amounts,
      total,
    };
  }

  seedBatch(products: IProduct[]): void {
    try {
      const uuids: string[] = [];
      this.catalogById.clear();
      this.sortedCatalogCache = null;
      products.forEach((prod) => {
        const clean: IProduct = {
          ...prod,
          name: prod.name.trim(),
          amount: [],
        };
        this.catalogById.set(clean.uuid, clean);
        uuids.push(clean.uuid);
        this.storageMMKV.set(clean.uuid, JSON.stringify(clean));
      });
      this.storageMMKV.set(PRODUCT_STORAGE_KEY, JSON.stringify(uuids));
      this.hydrated = true;
      this.load();
    } catch (error) {
      console.error("Failed to batch seed products:", error);
    }
  }

  generateLastPrices(uuid: string): void {
    const list = this.listRepository.getItem(uuid);
    if (!list) return;

    list.items.forEach((productUuid) => {
      const amounts = this.amountRepository.getAllItems(`${uuid}-${productUuid}`);
      const lastPrice = this.calculateAverageAmount(amounts);
      if (Number(lastPrice) > 0) {
        this.setLastPrice(productUuid, lastPrice);
      }
    });
  }

  setLastPrice(uuid: string, price: string): void {
    const base = this.catalogById.get(uuid);
    if (!base) return;

    const updatedLastPrices = [price, ...(base.lastPrices ?? [])];
    const updated: IProduct = {
      ...base,
      lastPrices: updatedLastPrices,
    };
    this.catalogById.set(uuid, updated);
    this.sortedCatalogCache = null;
    this.storageMMKV.set(uuid, JSON.stringify(updated));
  }

  calculateAverageAmount(items: IAmount[]): string {
    const validAmounts = items
      .map((item) => parseFloat(item.amount))
      .filter((val) => Number.isFinite(val) && val > 0);

    if (validAmounts.length === 0) {
      return "0";
    }

    const sum = validAmounts.reduce((total, amount) => total + amount, 0);
    const average = sum / validAmounts.length;
    return average.toFixed(2);
  }

  setTagFilter(tag: string): void {
    this.tagRepository.setTagFilter(tag);
    this.load();
    this.recalculateActiveListTotals();
  }

  getAllTagsByProductUuid(uuid: string[]): string[] {
    const result: string[] = [];
    uuid.forEach((id) => {
      const currentItem = this.catalogById.get(id);
      if (currentItem && !result.includes(currentItem.tag)) {
        result.push(currentItem.tag);
      }
    });
    return result;
  }

  getProductsToSelect(): ITagsProductsMultiSelect[] {
    if (!this.hydrated) this.hydrateFromStorage();

    const categoriesById = new Map<string, ITagsProductsMultiSelect>();
    this.tagRepository.tags.forEach((tag) => {
      categoriesById.set(tag.uuid, {
        id: tag.uuid,
        name: tag.name,
        children: [],
      });
    });

    const activeProductIds = new Set(this.listRepository.listActive?.items ?? []);
    this.catalogById.forEach((product) => {
      const category = categoriesById.get(product.tag);
      if (category && !activeProductIds.has(product.uuid)) {
        category.children.push({ id: product.uuid, name: product.name });
      }
    });

    const categories = Array.from(categoriesById.values())
      .filter((category) => category.children.length > 0)
      .map((category) => ({
        ...category,
        children: this.sortArrayOfObjects(category.children, "name"),
      }));

    return this.sortArrayOfObjects(categories, "name");
  }

  load(): void {
    if (!this.hydrated) this.hydrateFromStorage();

    let loaded = this.getAllItems();
    const selectedTag = this.tagRepository.tagFilter;
    if (!this.langFilterAll.includes(selectedTag)) {
      const tag = this.tagRepository.tags.find(
        (item) => item.name === selectedTag
      );
      if (tag) {
        loaded = loaded.filter((product) => product.tag === tag.uuid);
      }
    }
    if (this.products !== loaded) {
      this.products = loaded;
    }
  }

  addItemByUuid(item: IProduct): void {
    try {
      if (!this.catalogById.has(item.uuid)) {
        const clean: IProduct = { ...item, name: item.name.trim(), amount: [] };
        this.catalogById.set(clean.uuid, clean);
        this.sortedCatalogCache = null;
        this.storageMMKV.set(clean.uuid, JSON.stringify(clean));
      }
    } catch (error) {
      console.error("Failed to add product by uuid:", error);
    }
  }

  editItem(uuid: string, name: string, tag?: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const currentItem = this.catalogById.get(uuid);
      if (!currentItem) return;

      if (this.itemExistsByName(trimmed, uuid)) {
        this.toast.showToast("productNameAlreadyExists");
        return;
      }

      const updated: IProduct = {
        ...currentItem,
        name: trimmed,
        tag: tag && tag !== "" ? tag : currentItem.tag,
      };
      this.catalogById.set(uuid, updated);
      this.sortedCatalogCache = null;
      this.storageMMKV.set(uuid, JSON.stringify(updated));
      this.load();
      this.toast.showToast("productEditedSuccessfully");
    } catch (error) {
      console.error("Failed to edit product:", error);
    }
  }

  addItemsToStorage(items: string): void {
    try {
      this.storageMMKV.set(PRODUCT_STORAGE_KEY, items);
    } catch (error) {
      console.error("Failed to persist products:", error);
    }
  }

  addItem(item: IProduct): boolean {
    const trimmed = item.name.trim();
    if (!trimmed) return false;

    try {
      if (!this.itemExistsByName(trimmed)) {
        const clean: IProduct = { ...item, name: trimmed, amount: [] };
        this.catalogById.set(clean.uuid, clean);
        this.sortedCatalogCache = null;
        this.storageMMKV.set(clean.uuid, JSON.stringify(clean));
        this.addItemsToStorage(
          JSON.stringify(Array.from(this.catalogById.keys()))
        );
        this.load();
        this.toast.showToast("productCreatedSuccessfully");
        return true;
      }
      this.toast.showToast("productNameAlreadyExists");
      return false;
    } catch (error) {
      console.error("Failed to add product:", error);
      return false;
    }
  }

  getItem(uuid: string): IProduct | undefined {
    if (!uuid) return undefined;
    if (!this.hydrated) this.hydrateFromStorage();
    return this.catalogById.get(uuid);
  }

  getProductByUuid(uuid: string): IProduct | undefined {
    return this.getItem(uuid);
  }

  getTotal(amounts: IAmount[]): number {
    let total = 0;
    amounts.forEach((amount) => {
      const price = Number(amount?.amount);
      const qty = Number(amount?.quantity);
      if (Number.isFinite(price) && Number.isFinite(qty)) {
        total += price * qty;
      }
    });
    return total;
  }

  getTotalUn(amounts: IAmount[]): number {
    let total = 0;
    amounts.forEach((amount) => {
      if (!amount || !amount.amount || amount.amount === "") return;
      const isWeight = !amount.type || String(amount.quantity).includes(".");
      const quantity = isWeight ? 1 : Math.max(1, Number(amount.quantity) || 1);
      total += quantity;
    });
    return total;
  }

  recalculateActiveListTotals(): void {
    if (!this.listRepository.listActive) return;

    const itemsQTY = this.listRepository.listActive.itemsQTY;
    let total = 0;
    let totalUn = 0;
    let totalWithAmount = 0;
    let totalWithoutAmount = 0;

    this.products.forEach((product) => {
      const validAmounts = product.amount.filter(
        (a) => a && a.amount && a.amount !== ""
      );

      total += this.getTotal(validAmounts);

      if (validAmounts.length > 0) {
        const unitsPurchased = this.getTotalUn(validAmounts);
        totalUn += unitsPurchased;
        totalWithoutAmount += unitsPurchased;
        totalWithAmount += 1;
      } else {
        const qty = itemsQTY?.[product.uuid];
        const isWeightOrLarge =
          qty !== undefined && (qty.includes(".") || Number(qty) > 100);
        const plannedUnits = isWeightOrLarge
          ? 1
          : Math.max(1, Number(qty || "1") || 1);
        totalUn += plannedUnits;
      }
    });

    runInAction(() => {
      this.listRepository.updateActiveTotals({
        total,
        totalUn,
        totalWithAmount,
        totalWithoutAmount,
      });
    });
  }

  updateTotal(): void {
    this.recalculateActiveListTotals();
  }

  updateTotalUn(): void {
    this.recalculateActiveListTotals();
  }

  updateTotalWithAmount(): void {
    this.recalculateActiveListTotals();
  }

  updateTotalWithoutAmount(): void {
    this.recalculateActiveListTotals();
  }

  getAllItems(): IProduct[] {
    if (!this.hydrated) this.hydrateFromStorage();

    try {
      const activeList = this.listRepository.listActive;
      const activeTag = this.tagRepository.tagActive;

      // Fast path for the full product catalog: reuse sorted cache when nothing changed
      if (!activeList && !activeTag) {
        if (!this.sortedCatalogCache) {
          const catalogItems = Array.from(
            this.catalogById.values(),
            (base) => ({ ...base })
          );
          this.sortedCatalogCache = this.sortArrayOfObjects(
            catalogItems,
            "name"
          );
        }
        return this.sortedCatalogCache;
      }

      // Fast path when a shopping list is open: only inspect the list's items
      if (activeList && !activeTag) {
        const result: IProduct[] = [];
        activeList.items.forEach((uuid) => {
          const base = this.catalogById.get(uuid);
          if (base) {
            result.push(this.buildListProductInstance(base, activeList.uuid));
          }
        });
        return this.sortArrayOfObjects(result, "name");
      }

      const result: IProduct[] = [];
      this.catalogById.forEach((base) => {
        if (activeTag && base.tag !== activeTag.uuid) {
          return;
        }
        if (activeList) {
          result.push(this.buildListProductInstance(base, activeList.uuid));
        } else {
          result.push({ ...base });
        }
      });

      return this.sortArrayOfObjects(result, "name");
    } catch (error) {
      console.error("Failed to get all products:", error);
      return [];
    }
  }

  getAllItemsByTag(tagUuid: string): IProduct[] {
    if (!this.hydrated) this.hydrateFromStorage();

    try {
      const activeList = this.listRepository.listActive;
      const result: IProduct[] = [];
      this.catalogById.forEach((base) => {
        if (base.tag !== tagUuid) return;
        if (activeList) {
          result.push(this.buildListProductInstance(base, activeList.uuid));
        } else {
          result.push({ ...base });
        }
      });
      return this.sortArrayOfObjects(result, "name");
    } catch (error) {
      console.error("Failed to get products by category:", error);
      return [];
    }
  }

  getAllItemsProductTiny(): IProductTiny[] {
    if (!this.hydrated) this.hydrateFromStorage();

    const activeTag = this.tagRepository.tagActive;
    if (!activeTag) return [];

    const activeListItems = new Set(
      this.listRepository.listActive?.items ?? []
    );
    const result: IProductTiny[] = [];
    this.catalogById.forEach((item) => {
      if (item.tag === activeTag.uuid && !activeListItems.has(item.uuid)) {
        result.push({ id: item.uuid, name: item.name });
      }
    });
    return result;
  }

  getAllItemsMap(): string[] {
    if (!this.hydrated) this.hydrateFromStorage();
    return Array.from(this.catalogById.keys());
  }

  removeItemByUuid(uuid: string): void {
    try {
      this.catalogById.delete(uuid);
      this.sortedCatalogCache = null;
      this.storageMMKV.delete(uuid);
    } catch (error) {
      console.error("Failed to remove product by uuid:", error);
    }
  }

  removeItemFromlist(uuid: string): void {
    this.listRepository.removeItemFromlist(uuid);
    this.load();
    const remainingItems = this.listRepository.listActive?.items ?? [];
    const updatedTags = this.getAllTagsByProductUuid(remainingItems);
    this.listRepository.updateTags(updatedTags);

    const currentFilter = this.tagRepository.tagFilter;
    const allLabel = I18n.t("all");
    if (
      currentFilter !== allLabel &&
      !updatedTags.some((tagUuid) => {
        const tag = this.tagRepository.getItem(tagUuid);
        return tag?.name === currentFilter;
      })
    ) {
      this.setTagFilter(allLabel);
    } else {
      this.recalculateActiveListTotals();
    }
    this.toast.showToast("productDeletedSuccessfully");
  }

  removeItem(uuid: string): void {
    try {
      this.removeItemByUuid(uuid);
      this.addItemsToStorage(
        JSON.stringify(Array.from(this.catalogById.keys()))
      );
      this.listRepository.removeProductsFromActiveLists(
        new Set([uuid]),
        (ids) => this.getAllTagsByProductUuid(ids)
      );
      this.load();
      this.toast.showToast("productDeletedSuccessfully");
    } catch (error) {
      console.error("Failed to remove product:", error);
    }
  }

  removeItemsByTag(tagUuid: string, tagName?: string): void {
    try {
      const uuidsToRemove = new Set<string>();

      this.catalogById.forEach((item, uuid) => {
        const matchesTag =
          item.tag === tagUuid ||
          (tagName !== undefined && item.tag === tagName);
        if (matchesTag) {
          uuidsToRemove.add(uuid);
        }
      });

      if (uuidsToRemove.size > 0) {
        uuidsToRemove.forEach((uuid) => this.removeItemByUuid(uuid));
        this.addItemsToStorage(
          JSON.stringify(Array.from(this.catalogById.keys()))
        );
        this.listRepository.removeProductsFromActiveLists(
          uuidsToRemove,
          (ids) => this.getAllTagsByProductUuid(ids)
        );
        this.load();
      }
    } catch (error) {
      console.error("Failed to remove products by category:", error);
    }
  }

  itemExists(uuid: string): boolean {
    if (!this.hydrated) this.hydrateFromStorage();
    return this.catalogById.has(uuid);
  }

  itemExistsByName(name: string, excludeUuid?: string): boolean {
    if (!this.hydrated) this.hydrateFromStorage();
    const normalized = name.trim().toLowerCase();
    for (const item of this.catalogById.values()) {
      if (excludeUuid && item.uuid === excludeUuid) continue;
      if (item.name.trim().toLowerCase() === normalized) return true;
    }
    return false;
  }
}

export const productRepository = new ProductRepository(
  tagRepository,
  listRepository,
  configRepository,
  amountRepository,
  storageMMKV,
  sortArrayOfObjects,
  LANG_FILTER_ALL,
  toastService
);
export default productRepository;
