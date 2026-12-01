import type { colorTheme } from "src/theme";
import { formatValue } from "src/shared/utils";
import type { FontAwesomeIconName, IAmount, IProduct } from "src/types";

export const showUnitFromAmount = (amounts: IAmount[]): string => {
  let checkUnit = true;
  let unit = "Un";
  let quantity = 0;

  amounts.forEach((amount) => {
    if (checkUnit) unit = !amount.type ? "Kg" : "Un";
    if (!amount.type) checkUnit = false;
    quantity = Number(quantity) + Number(amount.quantity);
  });

  if (unit === "Un") {
    return `Un: ${formatValue(quantity.toFixed(0))}`;
  }
  return String(formatValue(quantity.toFixed(3)));
};

export const getTotalQuantity = (item: IProduct): number =>
  item.amount.reduce((sum, a) => sum + Number(a.quantity || 0), 0);

export const getHasAmount = (item: IProduct): boolean =>
  item.amount.some((a) => a.amount !== "");

export const getItemIconName = (
  item: IProduct,
  itemsQTY: string
): FontAwesomeIconName => {
  const hasAmount = getHasAmount(item);
  if (item.amount.length > 0 && getTotalQuantity(item) < Number(itemsQTY)) {
    return "exclamation-circle";
  }
  return hasAmount ? "check-circle-o" : "circle-o";
};

export const getItemIconColor = (
  item: IProduct,
  itemsQTY: string,
  colors: colorTheme
): string => {
  const hasAmount = getHasAmount(item);
  if (item.amount.length > 0 && getTotalQuantity(item) < Number(itemsQTY)) {
    return colors.warning;
  }
  return hasAmount
    ? colors.itemListItemOpenIconFilled
    : colors.itemListItemOpenIcon;
};

export const formatListItemTitle = (name: string, itemsQTY: string): string => {
  if (itemsQTY.includes(".") || Number(itemsQTY) > 100) {
    return `${name} ${formatValue(itemsQTY)}`;
  }
  return `${formatValue(itemsQTY)} ${name}`;
};
