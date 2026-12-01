export interface IMMKVStorage {
  clearAll(): void;
  getAll(): string[] | null;
  get(key: string): string | null;
  set(key: string, data: string): void;
  delete(key: string): void;
}

export default IMMKVStorage;
