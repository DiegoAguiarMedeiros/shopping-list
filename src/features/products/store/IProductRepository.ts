import type { IMMKVStorage, IToast } from "src/shared/services";
import type { ISortArrayOfObjects } from "src/shared/utils";
import type {
  IAmount,
  IProduct,
  IProductTiny,
  ITagsProductsMultiSelect,
} from "src/types";
import type { ITagRepository } from "src/features/categories/store";
import type { IListRepository } from "src/features/lists/store";
import type { IAmountRepository } from "src/features/list-items/store";

export interface IProductRepository {
  products: IProduct[];
  tagRepository: ITagRepository;
  listRepository: IListRepository;
  amountRepository: IAmountRepository;
  sortArrayOfObjects: ISortArrayOfObjects;
  storageMMKV: IMMKVStorage;
  toast: IToast;
  load(): void;
  seedBatch(products: IProduct[]): void;
  addItemByUuid(item: IProduct): void;
  addItem(item: IProduct): boolean;
  addItemsToStorage(items: string): void;
  getItem(uuid: string): IProduct | undefined;
  getProductByUuid(uuid: string): IProduct | undefined;
  getAllItems(): IProduct[];
  getAllItemsByTag(tagUuid: string): IProduct[];
  getAllItemsMap(): string[];
  editItem(uuid: string, name: string, tag?: string): void;
  removeItem(uuid: string): void;
  removeItemsByTag(tagUuid: string, tagName?: string): void;
  removeItemByUuid(uuid: string): void;
  removeItemFromlist(uuid: string): void;
  itemExists(uuid: string): boolean;
  itemExistsByName(name: string, excludeUuid?: string): boolean;
  getProductsToSelect(listUuid?: string): ITagsProductsMultiSelect[];
  getAllItemsProductTiny(): IProductTiny[];
  getAllTagsByProductUuid(uuid: string[]): string[];
  recalculateActiveListTotals(): void;
  updateTotal(): void;
  updateTotalUn(): void;
  updateTotalWithAmount(): void;
  updateTotalWithoutAmount(): void;
  getTotal(amounts: IAmount[]): number;
  getTotalUn(amounts: IAmount[]): number;
  setTagFilter(tag: string): void;
  generateLastPrices(uuid: string): void;
  calculateAverageAmount(items: IAmount[]): string;
  setLastPrice(uuid: string, price: string): void;
}
