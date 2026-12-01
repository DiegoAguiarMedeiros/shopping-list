import type React from "react";
import type { FontAwesome } from "@expo/vector-icons";

export type FontAwesomeIconName = React.ComponentProps<typeof FontAwesome>["name"];

export type BottomSheetHeight = "add" | "addCategory" | "edit" | "options" | "addProduct";

export type BottomSheetProps = {
  height: BottomSheetHeight;
  isVisible: boolean;
  children: React.ReactNode;
};

export type AppRouteName = "home" | "product" | "Items" | "ItemsArchived" | "history" | "config";
export type NavTabName = "home" | "product" | "add" | "history" | "config";

export interface RoutesProps {
  name: NavTabName;
  icon: FontAwesomeIconName;
  addButton: boolean;
  func: () => void;
}

export interface HeaderOptions {
  name: React.ReactNode;
  left: React.ReactNode | null;
  right: React.ReactNode | null;
}
