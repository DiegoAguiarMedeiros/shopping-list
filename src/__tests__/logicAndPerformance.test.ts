/// <reference types="jest" />

const getMockMemoryStore = (): Map<string, string> => {
  const g = globalThis as unknown as {
    __mmkvTestStore?: Map<string, string>;
  };
  if (!g.__mmkvTestStore) {
    g.__mmkvTestStore = new Map<string, string>();
  }
  return g.__mmkvTestStore;
};

jest.mock("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: (key: string) => {
      const g = globalThis as unknown as {
        __mmkvTestStore?: Map<string, string>;
      };
      if (!g.__mmkvTestStore) g.__mmkvTestStore = new Map<string, string>();
      return g.__mmkvTestStore.get(key);
    },
    set: (key: string, value: string) => {
      const g = globalThis as unknown as {
        __mmkvTestStore?: Map<string, string>;
      };
      if (!g.__mmkvTestStore) g.__mmkvTestStore = new Map<string, string>();
      g.__mmkvTestStore.set(key, value);
    },
    remove: (key: string) => {
      const g = globalThis as unknown as {
        __mmkvTestStore?: Map<string, string>;
      };
      if (!g.__mmkvTestStore) g.__mmkvTestStore = new Map<string, string>();
      g.__mmkvTestStore.delete(key);
    },
    clearAll: () => {
      const g = globalThis as unknown as {
        __mmkvTestStore?: Map<string, string>;
      };
      g.__mmkvTestStore?.clear();
    },
    getAllKeys: () => {
      const g = globalThis as unknown as {
        __mmkvTestStore?: Map<string, string>;
      };
      return g.__mmkvTestStore ? Array.from(g.__mmkvTestStore.keys()) : [];
    },
  }),
}));

jest.mock("react-native-toast-message", () => ({
  __esModule: true,
  default: {
    show: jest.fn(),
  },
}));

import {
  parsePositiveAmount,
  sanitizeCurrencyInput,
  sortArrayOfObjects,
} from "src/shared/utils";
import { getColorTheme } from "src/theme";
import { tagRepository } from "src/features/categories/store";
import { listRepository } from "src/features/lists/store";
import { amountRepository } from "src/features/list-items/store";
import { productRepository } from "src/features/products/store";

describe("Utilitários de ordenação e sanitização monetária", () => {
  it("ordena palavras acentuadas e números em ordem natural", () => {
    const items = [
      { name: "Zebra" },
      { name: "Óleos" },
      { name: "Água" },
      { name: "Banana" },
      { name: "Açougue" },
      { name: "Lista 10" },
      { name: "Lista 2" },
    ];

    const sorted = sortArrayOfObjects(items, "name").map((i) => i.name);
    expect(sorted).toEqual([
      "Açougue",
      "Água",
      "Banana",
      "Lista 2",
      "Lista 10",
      "Óleos",
      "Zebra",
    ]);
  });

  it("sanitiza entradas monetárias e rejeita valores inválidos ou zerados", () => {
    expect(sanitizeCurrencyInput("12,50")).toBe("12.50");
    expect(sanitizeCurrencyInput("12,5,99")).toBe("12.59");
    expect(sanitizeCurrencyInput("abc19.995xyz")).toBe("19.99");

    expect(parsePositiveAmount("12,50")).toBe(12.5);
    expect(parsePositiveAmount("0")).toBeNull();
    expect(parsePositiveAmount(".")).toBeNull();
    expect(parsePositiveAmount("")).toBeNull();
  });

  it("ajusta contraste de onPrimary dinamicamente para cores claras e escuras", () => {
    const darkAccentTheme = getColorTheme("#605DE5", "light");
    expect(darkAccentTheme.onPrimary).toBe("#FFF");

    const lightAccentTheme = getColorTheme("#FFFFAA", "light");
    expect(lightAccentTheme.onPrimary).toBe("#000");
  });
});

describe("Repositórios, Cálculos Financeiros, Filtros e Limpeza de Dados", () => {
  beforeEach(() => {
    getMockMemoryStore().clear();
    tagRepository.seedBatch([
      { uuid: "cat-laticinios", name: "Laticínios", productsQTD: 1 },
      { uuid: "cat-acougue", name: "Açougue", productsQTD: 1 },
    ]);
    productRepository.seedBatch([
      {
        uuid: "prod-leite",
        name: "Leite Integral",
        amount: [],
        unit: "Un",
        tag: "cat-laticinios",
      },
      {
        uuid: "prod-picanha",
        name: "Picanha",
        amount: [],
        unit: "Kg",
        tag: "cat-acougue",
      },
    ]);
    listRepository.setListActiveNull();
    tagRepository.setTagFilter("Todos");
  });

  it("calcula getTotal e getTotalUn corretamente para itens unitários (preço inteiro) e por peso (Kg)", () => {
    const unitAmounts = [
      { uuid: "a1", amount: "5", type: true, quantity: "4" },
    ];
    expect(productRepository.getTotal(unitAmounts)).toBe(20);
    expect(productRepository.getTotalUn(unitAmounts)).toBe(4);

    const weightAmounts = [
      { uuid: "a2", amount: "39.90", type: false, quantity: "1.500" },
    ];
    expect(productRepository.getTotal(weightAmounts)).toBeCloseTo(59.85, 2);
    expect(productRepository.getTotalUn(weightAmounts)).toBe(1);
  });

  it("preserva totais ao adicionar novos itens e recalcula subtotal ao filtrar por categoria", () => {
    listRepository.addItem({
      uuid: "list-1",
      name: "Compra do Mês",
      tags: ["cat-laticinios"],
      items: ["prod-leite"],
      itemsQTY: { "prod-leite": "3" },
      createAt: Date.now(),
    });

    listRepository.setListActive("list-1");
    amountRepository.addItem("list-1-prod-leite", {
      uuid: "amt-leite",
      amount: "6",
      type: true,
      quantity: "3",
    });

    productRepository.load();
    productRepository.recalculateActiveListTotals();

    expect(listRepository.listActive?.total).toBe(18);
    expect(listRepository.listActive?.totalUn).toBe(3);
    expect(listRepository.listActive?.totalWithoutAmount).toBe(3);

    // Adiciona um segundo produto (Picanha) sem zerar os R$ 18 já lançados
    listRepository.addItemsTolist(["prod-picanha"], {
      "prod-picanha": "1.250",
    });
    listRepository.updateTags(
      productRepository.getAllTagsByProductUuid(
        listRepository.listActive?.items ?? []
      )
    );
    productRepository.load();
    productRepository.recalculateActiveListTotals();

    expect(listRepository.listActive?.total).toBe(18);
    expect(listRepository.listActive?.totalUn).toBe(4); // 3 Un de leite + 1 item por peso
    expect(listRepository.listActive?.totalWithoutAmount).toBe(3);

    // Lança preço da Picanha (1.200 kg x R$ 50 = R$ 60)
    amountRepository.addItem("list-1-prod-picanha", {
      uuid: "amt-picanha",
      amount: "50",
      type: false,
      quantity: "1.200",
    });
    productRepository.load();
    productRepository.recalculateActiveListTotals();

    expect(listRepository.listActive?.total).toBe(78);
    expect(listRepository.listActive?.totalUn).toBe(4);

    // Filtra apenas "Açougue": deve exibir o subtotal apenas de Açougue (R$ 60, 1/1)
    productRepository.setTagFilter("Açougue");
    expect(productRepository.products).toHaveLength(1);
    expect(listRepository.listActive?.total).toBe(60);
    expect(listRepository.listActive?.totalUn).toBe(1);
    expect(listRepository.listActive?.totalWithoutAmount).toBe(1);

    // Volta filtro para "Todos": restaura total geral (R$ 78, 4/4)
    productRepository.setTagFilter("Todos");
    expect(productRepository.products).toHaveLength(2);
    expect(listRepository.listActive?.total).toBe(78);
    expect(listRepository.listActive?.totalUn).toBe(4);
    expect(listRepository.listActive?.totalWithoutAmount).toBe(4);
  });

  it("impede nomes duplicados ignorando maiúsculas/minúsculas e espaços", () => {
    const added = productRepository.addItem({
      uuid: "prod-dup",
      name: "  leite integral  ",
      amount: [],
      unit: "Un",
      tag: "cat-laticinios",
    });
    expect(added).toBe(false);
  });

  it("limpa entradas de preço órfãs no MMKV ao excluir uma lista e remove produtos excluídos das listas ativas", () => {
    listRepository.addItem({
      uuid: "list-cleanup",
      name: "Feira",
      tags: ["cat-laticinios", "cat-acougue"],
      items: ["prod-leite", "prod-picanha"],
      createAt: Date.now(),
    });
    amountRepository.addItem("list-cleanup-prod-leite", {
      uuid: "amt-1",
      amount: "5.50",
      type: true,
      quantity: "2",
    });
    expect(amountRepository.itemExists("list-cleanup-prod-leite")).toBe(true);

    // Excluir produto do catálogo deve removê-lo da lista ativa e apagar seu amount
    productRepository.removeItem("prod-leite");
    expect(listRepository.getItem("list-cleanup")?.items).toEqual([
      "prod-picanha",
    ]);
    expect(amountRepository.itemExists("list-cleanup-prod-leite")).toBe(false);

    // Adicionar amount para prod-picanha e excluir a lista inteira deve limpar o amount restante
    amountRepository.addItem("list-cleanup-prod-picanha", {
      uuid: "amt-2",
      amount: "40",
      type: false,
      quantity: "1.000",
    });
    expect(amountRepository.itemExists("list-cleanup-prod-picanha")).toBe(true);

    listRepository.removeItem("list-cleanup");
    expect(amountRepository.itemExists("list-cleanup-prod-picanha")).toBe(
      false
    );
  });
});
