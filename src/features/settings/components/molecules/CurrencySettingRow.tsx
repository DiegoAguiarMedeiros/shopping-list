import React from "react";
import { I18n } from "src/locales";
import type { colorTheme } from "src/theme";
import type { CurrencyOption } from "src/types";
import {
  GridItemWrapperInner,
  GridItemWrapperRow,
  InputSelect,
  Title2,
} from "src/shared/ui";

export interface CurrencySettingRowProps {
  currency: string;
  currencyItems: CurrencyOption[];
  colors: colorTheme;
  onSelectCurrency: (currency: string) => void;
}

export const CurrencySettingRow = ({
  currency,
  currencyItems,
  colors,
  onSelectCurrency,
}: CurrencySettingRowProps) => (
  <>
    <GridItemWrapperRow height={60}>
      <GridItemWrapperInner width="100%">
        <Title2 color={colors.text}>
          {I18n.t("currency")} ({currency})
        </Title2>
      </GridItemWrapperInner>
    </GridItemWrapperRow>
    <GridItemWrapperRow height={60}>
      <InputSelect
        background={colors.selectCurrency}
        dropdownIconColor={colors.textSecondary}
        textColor={colors.textSecondary}
        items={currencyItems}
        selectedValue={currency}
        onValueChange={(val) => onSelectCurrency(val)}
      />
    </GridItemWrapperRow>
  </>
);
