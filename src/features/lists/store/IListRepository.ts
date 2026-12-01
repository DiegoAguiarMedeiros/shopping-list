import type { IToast } from "src/shared/services";
import type { IList } from "src/types";

export interface ActiveListTotals {
  total: number;
  totalUn: number;
  totalWithAmount: number;
  totalWithoutAmount: number;
}

export interface IListRepository {
  lists: IList[];
  listActive: IList | null;
  listsArchived: IList[];
  listArchivedActive: IList | null;
  toast: IToast;
  load(): void;
  loadArchived(): void;
  addItemByUuid(item: IList): void;
  addItem(item: IList): void;
  addItemsTolist(items: string[], itemsQTY?: Record<string, string>): void;
  removeItemFromlist(uuid: string): void;
  removeProductsFromActiveLists(
    productUuids: Set<string>,
    resolveTags: (itemUuids: string[]) => string[]
  ): void;
  addItemsToStorage(items: string, key: string): void;
  getItem(uuid: string): IList | undefined;
  getListByUuid(uuid: string): IList | undefined;
  getAllItems(key: string): IList[];
  getAllItemsMap(key: string): string[];
  editItem(uuid: string, name: string): void;
  copyItem(uuid: string, name: string): void;
  removeItem(uuid: string): void;
  removeItemFromList(uuid: string): void;
  removeItemArchived(uuid: string): void;
  removeItemFromListArchived(uuid: string): void;
  removeItemByUuid(uuid: string): void;
  itemExists(uuid: string, list: string): boolean;
  setListActive(uuid: string): void;
  setListActiveNull(): void;
  updateTags(tags: string[]): void;
  updateActiveTotals(totals: ActiveListTotals): void;
  updateTotal(total: number): void;
  updateTotalUn(totalUn: number): void;
  updateTotalWithAmount(total: number): void;
  updateTotalWithoutAmount(total: number): void;
  archiveList(uuid: string): void;
  addItemTolistArchived(uuid: string): void;
}
