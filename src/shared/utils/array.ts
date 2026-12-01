import type { IListInterface, ITag } from "src/types";

export type ISortArrayOfObjects = <T>(arr: T[], key: keyof T) => T[];

const baseCollator = new Intl.Collator(undefined, {
  sensitivity: "base",
  numeric: true,
});

export function sortArrayOfObjects<T>(arr: T[], key: keyof T): T[] {
  return arr
    .slice()
    .sort((a, b) =>
      baseCollator.compare(String(a[key] ?? ""), String(b[key] ?? ""))
    );
}

export function removeDuplicates<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export const removeUndefinedFromArray = <T>(arr: T[]): T[] => {
  return arr.filter((item) => item !== null && item !== undefined);
};

export const checkTags = (tag: string, tags: ITag[]): boolean => {
  const normalized = tag.trim().toLowerCase();
  return tags.some((t) => t.name.trim().toLowerCase() === normalized);
};

export function convertToInterface<T extends { uuid: string }>(
  listArray: T[]
): IListInterface<T> {
  const listInterface = {} as IListInterface<T>;
  listArray.forEach((item) => {
    listInterface[item.uuid] = item;
  });
  return listInterface;
}
