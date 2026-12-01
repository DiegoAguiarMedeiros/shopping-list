import React from "react";
import {
  SettingsDisplay,
  type SettingsDisplayProps,
} from "../components";

export type SettingsViewProps = SettingsDisplayProps;

export const SettingsView = (props: SettingsViewProps) => (
  <SettingsDisplay {...props} />
);

export default SettingsView;
