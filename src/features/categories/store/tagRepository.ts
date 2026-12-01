import { action, makeAutoObservable, observable } from "mobx";
import {
  type IToast,
  storageMMKV,
  toastService,
} from "src/shared/services";
import {
  type ISortArrayOfObjects,
  sortArrayOfObjects,
} from "src/shared/utils";
import type { ITag, ITagsSelect } from "src/types";
import type { ITagRepository } from "./ITagRepository";

const TAG_STORAGE_KEY = "SLSHOPPINGTAG";

class TagRepository implements ITagRepository {
  tags: ITag[] = [];
  tagActive: ITag | null = null;
  tagFilter: string = "All";
  sortArrayOfObjects: ISortArrayOfObjects;
  toast: IToast;

  private itemsById = new Map<string, ITag>();
  private hydrated = false;

  constructor(sorter: ISortArrayOfObjects, toast: IToast) {
    this.toast = toast;
    this.sortArrayOfObjects = sorter;
    makeAutoObservable<TagRepository, "itemsById" | "hydrated">(this, {
      tags: observable.ref,
      setTagAcitve: action.bound,
      setTagAcitveNull: action.bound,
      setTagFilter: action.bound,
      itemsById: false,
      hydrated: false,
    });
    this.load();
  }

  private hydrateFromStorage(): void {
    this.itemsById.clear();
    try {
      const jsonMap = storageMMKV.get(TAG_STORAGE_KEY);
      const ids: string[] = jsonMap ? JSON.parse(jsonMap) : [];
      ids.forEach((uuid) => {
        const raw = storageMMKV.get(uuid);
        if (raw) {
          const parsed: ITag = JSON.parse(raw);
          this.itemsById.set(uuid, parsed);
        }
      });
      this.hydrated = true;
    } catch (error) {
      console.error("Failed to hydrate categories:", error);
    }
  }

  private syncSortedTags(): void {
    this.tags = this.sortArrayOfObjects(
      Array.from(this.itemsById.values()),
      "name"
    );
  }

  getTagToSelect(): ITagsSelect[] {
    return this.tags.map((tag) => ({ ...tag, id: tag.uuid }));
  }

  setTagAcitveNull(): void {
    this.tagActive = null;
  }

  setTagAcitve(uuid: string): void {
    const tag = this.getItem(uuid);
    if (tag) this.tagActive = tag;
  }

  setTagFilter(tag: string): void {
    this.tagFilter = tag;
  }

  getTagUuidByName(filter: string): string {
    const tagFiltered = this.tags.find((tag) => tag.name === filter);
    this.tagFilter = filter;
    return tagFiltered?.uuid ?? "";
  }

  load(): void {
    if (!this.hydrated) {
      this.hydrateFromStorage();
    }
    this.syncSortedTags();
  }

  seedBatch(categories: ITag[]): void {
    try {
      const uuids: string[] = [];
      this.itemsById.clear();
      categories.forEach((cat) => {
        const clean: ITag = { ...cat, name: cat.name.trim() };
        this.itemsById.set(clean.uuid, clean);
        uuids.push(clean.uuid);
        storageMMKV.set(clean.uuid, JSON.stringify(clean));
      });
      storageMMKV.set(TAG_STORAGE_KEY, JSON.stringify(uuids));
      this.hydrated = true;
      this.syncSortedTags();
    } catch (error) {
      console.error("Failed to batch seed categories:", error);
    }
  }

  increaseProductQTD(uuid: string): void {
    const currentItem = this.itemsById.get(uuid);
    if (currentItem) {
      const updated: ITag = {
        ...currentItem,
        productsQTD: currentItem.productsQTD + 1,
      };
      this.itemsById.set(uuid, updated);
      storageMMKV.set(uuid, JSON.stringify(updated));
      this.syncSortedTags();
    }
  }

  decreaseProductQTD(uuid: string): void {
    const currentItem = this.itemsById.get(uuid);
    if (currentItem) {
      const updated: ITag = {
        ...currentItem,
        productsQTD: Math.max(0, currentItem.productsQTD - 1),
      };
      this.itemsById.set(uuid, updated);
      storageMMKV.set(uuid, JSON.stringify(updated));
      this.syncSortedTags();
    }
  }

  addItemByUuid(item: ITag): void {
    try {
      if (!this.itemsById.has(item.uuid)) {
        const clean: ITag = { ...item, name: item.name.trim() };
        this.itemsById.set(clean.uuid, clean);
        storageMMKV.set(clean.uuid, JSON.stringify(clean));
        this.syncSortedTags();
      }
    } catch (error) {
      console.error("Failed to add category by uuid:", error);
    }
  }

  editItem(uuid: string, name: string): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      const currentItem = this.itemsById.get(uuid);
      if (!currentItem) return;

      if (this.itemExistsByName(trimmed, uuid)) {
        this.toast.showToast("categoryNameAlreadyExists");
        return;
      }

      const updated: ITag = { ...currentItem, name: trimmed };
      this.itemsById.set(uuid, updated);
      storageMMKV.set(uuid, JSON.stringify(updated));
      this.syncSortedTags();
      this.toast.showToast("categoryEditedSuccessfully");
    } catch (error) {
      console.error("Failed to edit category:", error);
    }
  }

  addItem(item: ITag): void {
    const trimmed = item.name.trim();
    if (!trimmed) return;
    try {
      if (!this.itemExistsByName(trimmed)) {
        const clean: ITag = { ...item, name: trimmed };
        this.itemsById.set(clean.uuid, clean);
        storageMMKV.set(clean.uuid, JSON.stringify(clean));
        this.addItemsToStorage(JSON.stringify(Array.from(this.itemsById.keys())));
        this.syncSortedTags();
        this.toast.showToast("categoryCreatedSuccessfully");
      } else {
        this.toast.showToast("categoryNameAlreadyExists");
      }
    } catch (error) {
      console.error("Failed to add category:", error);
    }
  }

  addItemsToStorage(items: string): void {
    try {
      storageMMKV.set(TAG_STORAGE_KEY, items);
    } catch (error) {
      console.error("Failed to persist categories:", error);
    }
  }

  getItem(uuid: string): ITag | undefined {
    if (!uuid) return undefined;
    if (!this.hydrated) this.hydrateFromStorage();
    return this.itemsById.get(uuid);
  }

  getAllItems(): ITag[] {
    if (!this.hydrated) this.hydrateFromStorage();
    return this.sortArrayOfObjects(Array.from(this.itemsById.values()), "name");
  }

  getAllItemsMap(): string[] {
    if (!this.hydrated) this.hydrateFromStorage();
    return Array.from(this.itemsById.keys());
  }

  removeItemByUuid(uuid: string): void {
    try {
      this.itemsById.delete(uuid);
      storageMMKV.delete(uuid);
    } catch (error) {
      console.error("Failed to remove category by uuid:", error);
    }
  }

  removeItem(uuid: string): void {
    try {
      this.removeItemByUuid(uuid);
      this.addItemsToStorage(JSON.stringify(Array.from(this.itemsById.keys())));
      this.syncSortedTags();
      this.toast.showToast("categoryDeletedSuccessfully");
    } catch (error) {
      console.error("Failed to remove category:", error);
    }
  }

  itemExists(uuid: string): boolean {
    if (!this.hydrated) this.hydrateFromStorage();
    return this.itemsById.has(uuid);
  }

  itemExistsByName(name: string, excludeUuid?: string): boolean {
    if (!this.hydrated) this.hydrateFromStorage();
    const normalized = name.trim().toLowerCase();
    for (const item of this.itemsById.values()) {
      if (excludeUuid && item.uuid === excludeUuid) continue;
      if (item.name.trim().toLowerCase() === normalized) return true;
    }
    return false;
  }
}

export const tagRepository = new TagRepository(sortArrayOfObjects, toastService);
export default tagRepository;
