import { createMMKV } from "react-native-mmkv";
import type { MMKV } from "react-native-mmkv";
import type { IMMKVStorage } from "./IMMKVStorage";

class MMKVStorage implements IMMKVStorage {
  constructor(private mmkv: MMKV) {}

  delete(key: string): void {
    this.mmkv.remove(key);
  }

  clearAll(): void {
    this.mmkv.clearAll();
  }

  getAll(): string[] | null {
    const keys = this.mmkv.getAllKeys();
    return keys ?? null;
  }

  get(key: string): string | null {
    const result = this.mmkv.getString(key);
    return result ?? null;
  }

  set(key: string, data: string): void {
    this.mmkv.set(key, data);
  }
}

const storage = createMMKV({
  id: "user-storage",
  encryptionKey: "hunter2",
});

export const storageMMKV = new MMKVStorage(storage);
export default storageMMKV;
