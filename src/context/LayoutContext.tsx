import React, {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  AppRouteName,
  BottomSheetHeight,
  BottomSheetProps,
  HeaderOptions,
} from "src/types";

interface LayoutContextValue {
  activeRoute: AppRouteName;
  setActiveRoute: React.Dispatch<React.SetStateAction<AppRouteName>>;
  headerOptions: HeaderOptions;
  setHeaderOptions: React.Dispatch<React.SetStateAction<HeaderOptions>>;
  productSearch: string;
  setProductSearch: React.Dispatch<React.SetStateAction<string>>;
  bottomSheetProps: BottomSheetProps;
  setBottomSheetProps: React.Dispatch<React.SetStateAction<BottomSheetProps>>;
  openBottomSheet: (children: React.ReactNode, height?: BottomSheetHeight) => void;
  closeBottomSheet: () => void;
  registerDefaultBottomSheetContent: (
    children: React.ReactNode,
    height?: BottomSheetHeight
  ) => void;
  registerNavigator: (nav: { navigate: (route: string, params?: Record<string, unknown>) => void } | null) => void;
  navigateTo: (route: AppRouteName, params?: Record<string, unknown>) => void;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const navigatorRef = useRef<{
    navigate: (route: string, params?: Record<string, unknown>) => void;
  } | null>(null);

  const [activeRoute, setActiveRoute] = useState<AppRouteName>("home");
  const [productSearch, setProductSearch] = useState("");
  const [headerOptions, setHeaderOptions] = useState<HeaderOptions>({
    left: null,
    name: null,
    right: null,
  });

  const [bottomSheetProps, setBottomSheetProps] = useState<BottomSheetProps>({
    children: null,
    height: "add",
    isVisible: false,
  });

  const openBottomSheet = useCallback(
    (content: React.ReactNode, height: BottomSheetHeight = "add") => {
      setBottomSheetProps({
        children: content,
        height,
        isVisible: true,
      });
    },
    []
  );

  const closeBottomSheet = useCallback(() => {
    setBottomSheetProps((prev) => ({
      ...prev,
      isVisible: false,
    }));
  }, []);

  const registerDefaultBottomSheetContent = useCallback(
    (content: React.ReactNode, height: BottomSheetHeight = "add") => {
      setBottomSheetProps({
        children: content,
        height,
        isVisible: false,
      });
    },
    []
  );

  const registerNavigator = useCallback(
    (nav: { navigate: (route: string, params?: Record<string, unknown>) => void } | null) => {
      navigatorRef.current = nav;
    },
    []
  );

  const navigateTo = useCallback(
    (route: AppRouteName, params?: Record<string, unknown>) => {
      setActiveRoute(route);
      navigatorRef.current?.navigate(route, params);
    },
    []
  );

  const value = useMemo<LayoutContextValue>(
    () => ({
      activeRoute,
      setActiveRoute,
      headerOptions,
      setHeaderOptions,
      productSearch,
      setProductSearch,
      bottomSheetProps,
      setBottomSheetProps,
      openBottomSheet,
      closeBottomSheet,
      registerDefaultBottomSheetContent,
      registerNavigator,
      navigateTo,
    }),
    [
      activeRoute,
      headerOptions,
      productSearch,
      bottomSheetProps,
      openBottomSheet,
      closeBottomSheet,
      registerDefaultBottomSheetContent,
      registerNavigator,
      navigateTo,
    ]
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

export const useLayout = (): LayoutContextValue => {
  const ctx = useContext(LayoutContext);
  if (!ctx) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return ctx;
};
