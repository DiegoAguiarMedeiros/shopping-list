import React, { createContext, type ReactNode, useContext, useMemo } from "react";
import { listRepository as ListRepository } from "src/features/lists/store";
import { productRepository as ProductRepository } from "src/features/products/store";
import { tagRepository as TagRepository } from "src/features/categories/store";
import { amountRepository as AmountRepository } from "src/features/list-items/store";
import { configRepository as ConfigRepository } from "src/features/settings/store";

interface StoreContextProps {
  children: ReactNode;
}

const StoreContext = createContext({
  ListRepository,
  ProductRepository,
  TagRepository,
  AmountRepository,
  ConfigRepository,
});

export const StoreProvider = ({ children }: StoreContextProps) => {
  const storeValue = useMemo(
    () => ({
      ListRepository,
      ProductRepository,
      TagRepository,
      AmountRepository,
      ConfigRepository,
    }),
    []
  );
  return (
    <StoreContext.Provider value={storeValue}>{children}</StoreContext.Provider>
  );
};

export const useStores = () => useContext(StoreContext);
