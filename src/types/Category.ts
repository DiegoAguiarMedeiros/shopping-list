export interface ITag {
  children?: unknown;
  uuid: string;
  name: string;
  productsQTD: number;
}

export type ICategory = ITag;

export interface ITagsSelect {
  name: string;
  id: string;
}

export default ITag;
