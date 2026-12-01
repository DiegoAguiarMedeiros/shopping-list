import React from "react";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { formatMoney } from "src/shared/utils";
import { Text } from "src/shared/ui";

export interface AveragePriceStatProps {
  price: string[];
}

const calculateAveragePrice = (items: string[]): number => {
  const prices = items.map((item) => Number(item));
  if (prices.length === 0) return 0;
  const sum = prices.reduce((total, current) => total + current, 0);
  return sum / prices.length;
};

export const AveragePriceStat = ({
  price,
}: Readonly<AveragePriceStatProps>) => {
  const { ConfigRepository } = useStores();

  return (
    <>
      <Text
        color={ConfigRepository.color.textSecondary}
        align="right"
        style={{ fontSize: 12 }}
      >
        {I18n.t("averagePrice")}
      </Text>
      <Text
        align="right"
        color={ConfigRepository.color.text}
        style={{ fontSize: 12 }}
      >
        {ConfigRepository.currency} {formatMoney(calculateAveragePrice(price))}
      </Text>
    </>
  );
};

export default AveragePriceStat;
