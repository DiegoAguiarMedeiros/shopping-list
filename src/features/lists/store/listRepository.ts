import { action, makeAutoObservable } from "mobx";
import UUIDGenerator from "react-native-uuid";
import {
  type IToast,
  storageMMKV,
  toastService,
} from "src/shared/services";
import {
  type ISortArrayOfObjects,
  sortArrayOfObjects,
} from "src/shared/utils";
import type { IList } from "src/types";
import { amountRepository } from "src/features/list-items/store";
import type { ActiveListTotals, IListRepository } from "./IListRepository";

const LIST_STORAGE_KEY = "SLSHOPPINGLIST";
const LIST_ARCHIVED_STORAGE_KEY = "SLSHOPPINGLISTARCHIVED";

const computePlannedTotalUn = (
  items: string[],
  itemsQTY?: Record<string, string>
): number => {
  return items.reduce((sum, itemUuid) => {
    const qty = itemsQTY?.[itemUuid];
    if (!qty) return sum + 1;
    const isWeightOrLarge = qty.includes(".") || Number(qty) > 100;
    return sum + (isWeightOrLarge ? 1 : Math.max(1, Number(qty) || 1));
  }, 0);
};

class ListRepository implements IListRepository {
  lists: IList[] = [];
  listActive: IList | null = null;
  listsArchived: IList[] = [];
  listArchivedActive: IList | null = null;
  sortArrayOfObjects: ISortArrayOfObjects;
  toast: IToast;

  private itemsById = new Map<string, IList>();
  private activeIds = new Set<string>();
  private archivedIds = new Set<string>();
  private hydrated = false;

  constructor(sorter: ISortArrayOfObjects, toast: IToast) {
    this.toast = toast;
    this.sortArrayOfObjects = sorter;
    makeAutoObservable<
      ListRepository,
      "itemsById" | "activeIds" | "archivedIds" | "hydrated"
    >(this, {
      setListActive: action.bound,
      setListActiveNull: action.bound,
      itemsById: false,
      activeIds: false,
      archivedIds: false,
      hydrated: false,
    });
    this.hydrateFromStorage();
    this.syncActiveLists();
    this.syncArchivedLists();
  }

  private hydrateFromStorage(): void {
    this.itemsById.clear();
    this.activeIds.clear();
    this.archivedIds.clear();
    try {
      const rawActive = storageMMKV.get(LIST_STORAGE_KEY);
      const activeArr: string[] = rawActive ? JSON.parse(rawActive) : [];
      activeArr.forEach((uuid) => {
        const rawItem = storageMMKV.get(uuid);
        if (rawItem) {
          this.itemsById.set(uuid, JSON.parse(rawItem));
          this.activeIds.add(uuid);
        }
      });

      const rawArchived = storageMMKV.get(LIST_ARCHIVED_STORAGE_KEY);
      const archivedArr: string[] = rawArchived ? JSON.parse(rawArchived) : [];
      archivedArr.forEach((uuid) => {
        const rawItem = storageMMKV.get(uuid);
        if (rawItem) {
          this.itemsById.set(uuid, JSON.parse(rawItem));
          this.archivedIds.add(uuid);
        }
      });
      this.hydrated = true;
    } catch (error) {
      console.error("Failed to hydrate lists:", error);
    }
  }

  private syncActiveLists(): void {
    const activeItems: IList[] = [];
    this.activeIds.forEach((uuid) => {
      const item = this.itemsById.get(uuid);
      if (item) activeItems.push(item);
    });
    this.lists = this.sortArrayOfObjects(activeItems, "name");
  }

  private syncArchivedLists(): void {
    const archivedItems: IList[] = [];
    this.archivedIds.forEach((uuid) => {
      const item = this.itemsById.get(uuid);
      if (item) archivedItems.push(item);
    });
    this.listsArchived = this.sortArrayOfObjects(archivedItems, "name");
  }

  private persistList(updated: IList): void {
    this.itemsById.set(updated.uuid, updated);
    if (this.listActive?.uuid === updated.uuid) {
      this.listActive = updated;
    }
    storageMMKV.set(updated.uuid, JSON.stringify(updated));
    if (this.activeIds.has(updated.uuid)) {
      this.syncActiveLists();
    }
    if (this.archivedIds.has(updated.uuid)) {
      this.syncArchivedLists();
    }
  }

  updateActiveTotals(totals: ActiveListTotals): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (!current) return;

    const updated: IList = {
      ...current,
      total: totals.total,
      totalUn: totals.totalUn,
      totalWithAmount: totals.totalWithAmount,
      totalWithoutAmount: totals.totalWithoutAmount,
    };
    this.persistList(updated);
  }

  updateTotalUn(totalUn: number): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (current) this.persistList({ ...current, totalUn });
  }

  updateTags(tags: string[]): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (current) this.persistList({ ...current, tags });
  }

  updateTotal(total: number): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (current) this.persistList({ ...current, total });
  }

  updateTotalWithAmount(total: number): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (current) this.persistList({ ...current, totalWithAmount: total });
  }

  updateTotalWithoutAmount(total: number): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (current) this.persistList({ ...current, totalWithoutAmount: total });
  }

  addItemsTolist(items: string[], itemsQTY?: Record<string, string>): void {
    if (!items || items.length === 0) return;
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (!current) return;

    const mergedItems = Array.from(new Set([...current.items, ...items]));
    const nextQTY: Record<string, string> = { ...(current.itemsQTY ?? {}) };
    if (itemsQTY) {
      items.forEach((id) => {
        if (itemsQTY[id]) {
          nextQTY[id] = itemsQTY[id];
        }
      });
    }

    this.persistList({
      ...current,
      items: mergedItems,
      itemsQTY: nextQTY,
    });
    this.toast.showToast("productAddedSuccessfully");
  }

  removeItemFromlist(uuid: string): void {
    const current = this.listActive
      ? this.itemsById.get(this.listActive.uuid)
      : undefined;
    if (!current) return;

    const nextQTY = { ...(current.itemsQTY ?? {}) };
    delete nextQTY[uuid];

    this.persistList({
      ...current,
      items: current.items.filter((item) => item !== uuid),
      itemsQTY: nextQTY,
    });
  }

  removeProductsFromActiveLists(
    productUuids: Set<string>,
    resolveTags: (itemUuids: string[]) => string[]
  ): void {
    if (productUuids.size === 0) return;
    let anyChanged = false;

    this.activeIds.forEach((listUuid) => {
      const list = this.itemsById.get(listUuid);
      if (!list) return;

      const remainingItems = list.items.filter((id) => !productUuids.has(id));
      if (remainingItems.length === list.items.length) return;

      anyChanged = true;
      const nextQTY = { ...(list.itemsQTY ?? {}) };
      productUuids.forEach((prodUuid) => {
        delete nextQTY[prodUuid];
        amountRepository.removeAllItems(`${listUuid}-${prodUuid}`);
      });

      const updated: IList = {
        ...list,
        items: remainingItems,
        itemsQTY: nextQTY,
        tags: resolveTags(remainingItems),
      };
      this.itemsById.set(listUuid, updated);
      if (this.listActive?.uuid === listUuid) {
        this.listActive = updated;
      }
      storageMMKV.set(listUuid, JSON.stringify(updated));
    });

    if (anyChanged) {
      this.syncActiveLists();
    }
  }

  load(): void {
    if (!this.hydrated) this.hydrateFromStorage();
    this.syncActiveLists();
  }

  loadArchived(): void {
    if (!this.hydrated) this.hydrateFromStorage();
    this.syncArchivedLists();
  }

  setListActiveNull(): void {
    this.listActive = null;
  }

  setListActive(uuid: string): void {
    const list = this.getItem(uuid);
    if (list) this.listActive = list;
  }

  addItemByUuid(item: IList): void {
    try {
      if (!this.activeIds.has(item.uuid)) {
        const clean: IList = { ...item, name: item.name.trim() };
        this.itemsById.set(clean.uuid, clean);
        storageMMKV.set(clean.uuid, JSON.stringify(clean));
      }
    } catch (error) {
      console.error("Failed to add list by uuid:", error);
    }
  }

  editItem(uuid: string, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const currentItem = this.itemsById.get(uuid);
      if (currentItem) {
        this.persistList({ ...currentItem, name: trimmed });
        this.toast.showToast("listEditedSuccessfully");
      }
    } catch (error) {
      console.error("Failed to edit list:", error);
    }
  }

  copyItem(uuid: string, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const currentItem = this.itemsById.get(uuid);
      if (!currentItem) return;

      const clonedItems = [...currentItem.items];
      const clonedQTY = currentItem.itemsQTY
        ? { ...currentItem.itemsQTY }
        : undefined;

      const newList: IList = {
        ...currentItem,
        uuid: String(UUIDGenerator.v4()),
        name: trimmed,
        items: clonedItems,
        tags: [...currentItem.tags],
        itemsQTY: clonedQTY,
        total: 0,
        totalUn: computePlannedTotalUn(clonedItems, clonedQTY),
        totalWithAmount: 0,
        totalWithoutAmount: 0,
        createAt: Date.now(),
      };

      this.itemsById.set(newList.uuid, newList);
      this.activeIds.add(newList.uuid);
      storageMMKV.set(newList.uuid, JSON.stringify(newList));
      this.addItemsToStorage(
        JSON.stringify(Array.from(this.activeIds)),
        LIST_STORAGE_KEY
      );
      this.syncActiveLists();
      this.toast.showToast("listCopiedSuccessfully");
    } catch (error) {
      console.error("Failed to copy list:", error);
    }
  }

  addItem(item: IList): void {
    const trimmed = item.name.trim();
    if (!trimmed) return;
    try {
      if (!this.activeIds.has(item.uuid)) {
        const clean: IList = { ...item, name: trimmed };
        this.itemsById.set(clean.uuid, clean);
        this.activeIds.add(clean.uuid);
        storageMMKV.set(clean.uuid, JSON.stringify(clean));
        this.addItemsToStorage(
          JSON.stringify(Array.from(this.activeIds)),
          LIST_STORAGE_KEY
        );
        this.syncActiveLists();
        this.toast.showToast("listCreatedSuccessfully");
      }
    } catch (error) {
      console.error("Failed to add list:", error);
    }
  }

  archiveList(uuid: string): void {
    this.removeItemFromList(uuid);
    this.addItemTolistArchived(uuid);
    this.toast.showToast("listArchivedSuccessfully");
  }

  addItemTolistArchived(uuid: string): void {
    try {
      if (!this.archivedIds.has(uuid)) {
        this.archivedIds.add(uuid);
        this.addItemsToStorage(
          JSON.stringify(Array.from(this.archivedIds)),
          LIST_ARCHIVED_STORAGE_KEY
        );
        this.syncArchivedLists();
      }
    } catch (error) {
      console.error("Failed to archive list:", error);
    }
  }

  addItemsToStorage(items: string, key: string): void {
    try {
      storageMMKV.set(key, items);
    } catch (error) {
      console.error("Failed to persist lists:", error);
    }
  }

  getItem(uuid: string): IList | undefined {
    if (!uuid) return undefined;
    if (!this.hydrated) this.hydrateFromStorage();
    const cached = this.itemsById.get(uuid);
    if (cached) return cached;

    try {
      const jsonData = storageMMKV.get(uuid);
      if (!jsonData) return undefined;
      const parsed: IList = JSON.parse(jsonData);
      this.itemsById.set(uuid, parsed);
      return parsed;
    } catch (error) {
      console.error("Failed to get list:", error);
      return undefined;
    }
  }

  getListByUuid(uuid: string): IList | undefined {
    return this.getItem(uuid);
  }

  getAllItems(key: string): IList[] {
    if (!this.hydrated) this.hydrateFromStorage();
    const sourceSet =
      key === LIST_ARCHIVED_STORAGE_KEY ? this.archivedIds : this.activeIds;
    const result: IList[] = [];
    sourceSet.forEach((uuid) => {
      const item = this.itemsById.get(uuid);
      if (item) result.push(item);
    });
    return this.sortArrayOfObjects(result, "name");
  }

  getAllItemsMap(key: string): string[] {
    if (!this.hydrated) this.hydrateFromStorage();
    const sourceSet =
      key === LIST_ARCHIVED_STORAGE_KEY ? this.archivedIds : this.activeIds;
    return Array.from(sourceSet);
  }

  removeItemByUuid(uuid: string): void {
    try {
      this.itemsById.delete(uuid);
      storageMMKV.delete(uuid);
    } catch (error) {
      console.error("Failed to remove list by uuid:", error);
    }
  }

  removeItemFromList(uuid: string): void {
    try {
      this.activeIds.delete(uuid);
      this.addItemsToStorage(
        JSON.stringify(Array.from(this.activeIds)),
        LIST_STORAGE_KEY
      );
      this.syncActiveLists();
    } catch (error) {
      console.error("Failed to remove list from active map:", error);
    }
  }

  removeItem(uuid: string): void {
    try {
      const target = this.itemsById.get(uuid);
      if (target?.items?.length) {
        amountRepository.removeEntriesForList(uuid, target.items);
      }
      this.removeItemFromList(uuid);
      this.removeItemByUuid(uuid);
      this.toast.showToast("listDeletedSuccessfully");
    } catch (error) {
      console.error("Failed to remove list:", error);
    }
  }

  removeItemFromListArchived(uuid: string): void {
    try {
      this.archivedIds.delete(uuid);
      this.addItemsToStorage(
        JSON.stringify(Array.from(this.archivedIds)),
        LIST_ARCHIVED_STORAGE_KEY
      );
      this.syncArchivedLists();
    } catch (error) {
      console.error("Failed to remove list from archived map:", error);
    }
  }

  removeItemArchived(uuid: string): void {
    try {
      const target = this.itemsById.get(uuid);
      if (target?.items?.length) {
        amountRepository.removeEntriesForList(uuid, target.items);
      }
      this.removeItemFromListArchived(uuid);
      this.removeItemByUuid(uuid);
      this.toast.showToast("archivedListSuccessfullyDeleted");
    } catch (error) {
      console.error("Failed to remove archived list:", error);
    }
  }

  itemExists(uuid: string, list: string): boolean {
    if (!this.hydrated) this.hydrateFromStorage();
    return list === LIST_ARCHIVED_STORAGE_KEY
      ? this.archivedIds.has(uuid)
      : this.activeIds.has(uuid);
  }
}

export const listRepository = new ListRepository(sortArrayOfObjects, toastService);
export default listRepository;
