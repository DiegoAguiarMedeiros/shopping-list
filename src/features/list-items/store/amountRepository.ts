import { makeAutoObservable } from "mobx";
import { storageMMKV } from "src/shared/services";
import type { IAmount } from "src/types";
import type { IAmountRepository } from "./IAmountRepository";

class AmountRepository implements IAmountRepository {
  private cache = new Map<string, IAmount[]>();

  constructor() {
    makeAutoObservable<AmountRepository, "cache">(this, {
      cache: false,
    });
  }

  private readFromCacheOrStorage(uuid: string): IAmount[] {
    const cached = this.cache.get(uuid);
    if (cached) {
      return cached;
    }
    try {
      const jsonData = storageMMKV.get(uuid);
      const parsed: IAmount[] = jsonData ? JSON.parse(jsonData) : [];
      this.cache.set(uuid, parsed);
      return parsed;
    } catch (error) {
      console.error("Failed to get price entries:", error);
      return [];
    }
  }

  private persist(uuid: string, amounts: IAmount[]): void {
    this.cache.set(uuid, amounts);
    if (amounts.length > 0) {
      storageMMKV.set(uuid, JSON.stringify(amounts));
    } else {
      this.cache.delete(uuid);
      storageMMKV.delete(uuid);
    }
  }

  changeAmountQuantity(quantity: string, uuid: string, uuidAmount: string): void {
    try {
      const amounts = this.readFromCacheOrStorage(uuid);
      const amountMapped = amounts.map((amount) =>
        amount.uuid === uuidAmount ? { ...amount, quantity } : amount
      );
      this.persist(uuid, amountMapped);
    } catch (error) {
      console.error("Failed to change item quantity:", error);
    }
  }

  changeAmountType(type: boolean, uuid: string, uuidAmount: string): void {
    try {
      const amounts = this.readFromCacheOrStorage(uuid);
      const amountMapped = amounts.map((amount) =>
        amount.uuid === uuidAmount
          ? { ...amount, quantity: type ? "1" : "1.000", type }
          : amount
      );
      this.persist(uuid, amountMapped);
    } catch (error) {
      console.error("Failed to change item unit type:", error);
    }
  }

  addItem(uuid: string, item: IAmount): void {
    try {
      const amounts = this.readFromCacheOrStorage(uuid);
      this.persist(uuid, [...amounts, { ...item }]);
    } catch (error) {
      console.error("Failed to add price entry:", error);
    }
  }

  getAllItems(uuid: string): IAmount[] {
    const entries = this.readFromCacheOrStorage(uuid);
    return entries.map((entry) => ({ ...entry }));
  }

  removeItem(uuid: string, uuidAmount: string): void {
    try {
      const amounts = this.readFromCacheOrStorage(uuid).filter(
        (amount) => amount.uuid !== uuidAmount
      );
      this.persist(uuid, amounts);
    } catch (error) {
      console.error("Failed to remove price entry:", error);
    }
  }

  removeAllItems(uuid: string): void {
    try {
      this.cache.delete(uuid);
      storageMMKV.delete(uuid);
    } catch (error) {
      console.error("Failed to remove all price entries:", error);
    }
  }

  removeEntriesForList(listUuid: string, productUuids: string[]): void {
    productUuids.forEach((productUuid) => {
      this.removeAllItems(`${listUuid}-${productUuid}`);
    });
  }

  itemExists(uuid: string): boolean {
    if (this.cache.has(uuid)) {
      return (this.cache.get(uuid)?.length ?? 0) > 0;
    }
    try {
      const jsonData = storageMMKV.get(uuid);
      return Boolean(jsonData);
    } catch (error) {
      console.error("Failed to check if price entry exists:", error);
      return false;
    }
  }
}

export const amountRepository = new AmountRepository();
export default amountRepository;
