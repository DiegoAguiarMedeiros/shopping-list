import { useCallback, useState } from "react";
import { storageMMKV } from "src/shared/services";
import { useStores } from "src/context/StoreContext";
import { defaultCategories, defaultProducts } from "../data";

const ONBOARDING_STORAGE_KEY = "ONBOARDING";

export const setOnboardingCompleted = (value: boolean): void => {
  storageMMKV.set(ONBOARDING_STORAGE_KEY, JSON.stringify(value));
};

export const getOnboardingCompleted = async (): Promise<boolean> => {
  const stored = storageMMKV.get(ONBOARDING_STORAGE_KEY);
  return stored === "true";
};

export type SeedFeedback = {
  type: "success" | "error";
  message: string;
} | null;

export const useOnboarding = (onFinish: () => void) => {
  const { TagRepository, ProductRepository, ConfigRepository } = useStores();
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<SeedFeedback>(null);

  const seedDefaultData = useCallback(async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const existingTags = TagRepository.getAllItemsMap();
      const existingProducts = ProductRepository.getAllItemsMap();

      const productCountByTag = new Map<string, number>();
      defaultProducts.forEach((product) => {
        productCountByTag.set(
          product.tag,
          (productCountByTag.get(product.tag) ?? 0) + 1
        );
      });

      if (!existingTags || existingTags.length === 0) {
        const categoriesWithCounts = defaultCategories.map((cat) => ({
          ...cat,
          productsQTD: productCountByTag.get(cat.uuid) ?? 0,
        }));
        TagRepository.seedBatch(categoriesWithCounts);
      }

      if (!existingProducts || existingProducts.length === 0) {
        ProductRepository.seedBatch(defaultProducts);
      }

      setFeedback({
        type: "success",
        message: "Itens padrão adicionados com sucesso!",
      });
    } catch (error) {
      console.error("Failed to seed defaults:", error);
      setFeedback({
        type: "error",
        message: "Não foi possível adicionar os itens padrão.",
      });
    } finally {
      await new Promise((resolve) => setTimeout(resolve, 400));
      setSeeding(false);
      onFinish();
    }
  }, [TagRepository, ProductRepository, onFinish]);

  return {
    colors: ConfigRepository.color,
    seeding,
    feedback,
    seedDefaultData,
  };
};
