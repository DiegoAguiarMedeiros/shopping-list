import React from "react";
import { Switch as RNSwitch } from "react-native";
import { useStores } from "src/context/StoreContext";
import { Container } from "../container";
import { GridItemWrapperInner, GridItemWrapperRow } from "../grid-layout";
import { Text } from "../typography";

export interface SwitchLabelOnOff {
  on: string;
  off: string;
}

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: SwitchLabelOnOff;
}

export const Switch: React.FC<SwitchProps> = ({
  value,
  onValueChange,
  label,
}) => {
  const { ConfigRepository } = useStores();

  return (
    <Container noPadding>
      <GridItemWrapperRow>
        <GridItemWrapperInner width={50} align="flex-end">
          <Text
            color={ConfigRepository.color.itemListItemOpenTextSecondary}
            align="right"
          >
            {label[value ? "on" : "off"]}
          </Text>
        </GridItemWrapperInner>
        <GridItemWrapperInner width={50}>
          <RNSwitch
            value={value}
            onValueChange={onValueChange}
            trackColor={{
              false: ConfigRepository.color.switchTrackColorFalse,
              true: ConfigRepository.color.switchTrackColorTrue,
            }}
            thumbColor={
              value
                ? ConfigRepository.color.switchThumbColorTrue
                : ConfigRepository.color.switchThumbColorFalse
            }
          />
        </GridItemWrapperInner>
      </GridItemWrapperRow>
    </Container>
  );
};

export default Switch;
