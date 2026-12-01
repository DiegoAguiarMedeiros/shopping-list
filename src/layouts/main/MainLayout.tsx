import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, TouchableHighlight, View } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import {
  CommonActions,
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
  useNavigationContainerRef,
} from "@react-navigation/native";
import {
  CardStyleInterpolators,
  createStackNavigator,
  type StackHeaderStyleInterpolator,
} from "@react-navigation/stack";
import { NavigationBar } from "expo-navigation-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { LANG_FILTER_ALL } from "src/theme";
import { useStores } from "src/context/StoreContext";
import { LayoutProvider, useLayout } from "src/context/LayoutContext";
import type { AppRouteName, RoutesProps } from "src/types";
import {
  BottomNavigation,
  BottomSheet,
  HeaderSearchInput,
  Title,
} from "src/shared/ui";
import { CategoryForm } from "src/features/categories";
import { AddCatalogOptions, ProductForm } from "src/features/products";
import Home from "../../../app/home";
import ProductTab from "../../../app/product";
import Items from "../../../app/Items";
import ItemsArchived from "../../../app/ItemsArchived";
import History from "../../../app/history";
import ConfigScreen from "../../../app/config";

type MainStackParamList = {
  home: undefined;
  product: undefined;
  Items: { listId?: string } | undefined;
  ItemsArchived: { listId?: string } | undefined;
  history: undefined;
  config: undefined;
};

const Stack = createStackNavigator<MainStackParamList>();

const FAST_TRANSITION_SPEC = {
  animation: "timing" as const,
  config: {
    duration: 200,
    easing: Easing.out(Easing.cubic),
  },
};

const headerContentFadeInterpolator: StackHeaderStyleInterpolator = ({
  current,
  next,
}) => {
  const progress = Animated.add(
    current.progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
      extrapolate: "clamp",
    }),
    next
      ? next.progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 1],
          extrapolate: "clamp",
        })
      : 0
  );

  const opacity = progress.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, 1, 0],
  });

  return {
    leftButtonStyle: { opacity },
    rightButtonStyle: { opacity },
    titleStyle: { opacity },
  };
};

const MainLayoutInner = observer(() => {
  const { ListRepository, ProductRepository, TagRepository, ConfigRepository } =
    useStores();
  const {
    activeRoute,
    setActiveRoute,
    headerOptions,
    setProductSearch,
    bottomSheetProps,
    setBottomSheetProps,
    openBottomSheet,
    closeBottomSheet,
  } = useLayout();

  void ConfigRepository.lang;
  const colors = ConfigRepository.color;

  const navigationRef = useNavigationContainerRef<MainStackParamList>();
  const preloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSearchingProduct, setIsSearchingProduct] = useState(false);

  const scheduleProductPreload = useCallback(() => {
    if (preloadTimerRef.current) {
      clearTimeout(preloadTimerRef.current);
    }
    preloadTimerRef.current = setTimeout(() => {
      if (!navigationRef.isReady()) return;
      const rootState = navigationRef.getRootState() as
        | {
            routes?: { name: string }[];
            preloadedRoutes?: { name: string }[];
          }
        | undefined;
      if (!rootState) return;
      const currentName = navigationRef.getCurrentRoute()?.name;
      if (currentName !== "home") return;

      const alreadyMounted =
        rootState.routes?.some((r) => r.name === "product") ||
        rootState.preloadedRoutes?.some((r) => r.name === "product");

      if (!alreadyMounted) {
        navigationRef.dispatch(CommonActions.preload("product"));
      }
    }, 300);
  }, [navigationRef]);

  useEffect(() => {
    return () => {
      if (preloadTimerRef.current) {
        clearTimeout(preloadTimerRef.current);
      }
    };
  }, []);

  const navigationTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: colors.theme === "dark",
      colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.backgroundPrimary,
        card: colors.primary,
        text: colors.onPrimary,
        border: "transparent",
      },
    }),
    [colors.backgroundPrimary, colors.onPrimary, colors.primary, colors.theme]
  );

  const handleOpenProductAddOptions = useCallback(() => {
    openBottomSheet(
      <AddCatalogOptions
        onSelectProduct={() =>
          openBottomSheet(
            <ProductForm
              action="addList"
              buttonText="add"
              onClose={closeBottomSheet}
            />,
            "addProduct"
          )
        }
        onSelectCategory={() =>
          openBottomSheet(
            <CategoryForm
              action="addTag"
              buttonText="add"
              onClose={closeBottomSheet}
            />,
            "addCategory"
          )
        }
        onCancel={closeBottomSheet}
      />,
      "options"
    );
  }, [openBottomSheet, closeBottomSheet]);

  const handleClearProductSearch = useCallback(() => {
    setProductSearch("");
    setIsSearchingProduct(false);
  }, [setProductSearch]);

  const handleChangeRoute = useCallback(
    (route: "home" | "product" | "history" | "config") => {
      if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name === route) {
        return;
      }

      closeBottomSheet();

      if (route === "home") {
        if (ListRepository.listActive) {
          ProductRepository.setTagFilter(I18n.t("all"));
        }
        ListRepository.setListActiveNull();
      }

      if (route === "product") {
        const needsReload =
          ListRepository.listActive !== null ||
          TagRepository.tagActive !== null ||
          !LANG_FILTER_ALL.includes(TagRepository.tagFilter);

        if (ListRepository.listActive !== null) {
          ListRepository.setListActiveNull();
        }
        if (TagRepository.tagActive !== null) {
          TagRepository.setTagAcitveNull();
        }
        if (needsReload) {
          ProductRepository.setTagFilter(I18n.t("all"));
        }
        setProductSearch((prev) => (prev === "" ? prev : ""));
        setIsSearchingProduct((prev) => (prev ? false : prev));
      }

      if (navigationRef.isReady()) {
        navigationRef.navigate(route);
      }
      setActiveRoute(route);
    },
    [
      closeBottomSheet,
      ListRepository,
      ProductRepository,
      TagRepository,
      navigationRef,
      setProductSearch,
      setActiveRoute,
    ]
  );

  const handleStateChange = useCallback(() => {
    const currentName = navigationRef.getCurrentRoute()?.name as
      | AppRouteName
      | undefined;
    if (!currentName) return;
    setActiveRoute((prev) => (prev === currentName ? prev : currentName));
    if (currentName === "home") {
      scheduleProductPreload();
    }
  }, [navigationRef, scheduleProductPreload, setActiveRoute]);

  const routes: RoutesProps[] = [
    {
      name: "home",
      icon: "shopping-bag",
      addButton: false,
      func: () => handleChangeRoute("home"),
    },
    {
      name: "product",
      icon: "cube",
      addButton: false,
      func: () => handleChangeRoute("product"),
    },
    {
      name: "add",
      icon: "plus",
      addButton: true,
      func: () => {
        if (
          activeRoute === "history" ||
          activeRoute === "ItemsArchived" ||
          activeRoute === "config"
        ) {
          return;
        }
        if (activeRoute === "product") {
          handleOpenProductAddOptions();
          return;
        }
        setBottomSheetProps((prev) => ({ ...prev, isVisible: true }));
      },
    },
    {
      name: "history",
      icon: "history",
      addButton: false,
      func: () => handleChangeRoute("history"),
    },
    {
      name: "config",
      icon: "gear",
      addButton: false,
      func: () => handleChangeRoute("config"),
    },
  ];

  const activeBottomTab =
    activeRoute === "Items"
      ? "home"
      : activeRoute === "ItemsArchived"
        ? "history"
        : activeRoute;

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundPrimary }}>
      <NavigationBar style={colors.theme === "light" ? "dark" : "light"} />
      <View style={{ flex: 1, backgroundColor: colors.backgroundPrimary }}>
        <NavigationIndependentTree>
          <NavigationContainer
            ref={navigationRef}
            theme={navigationTheme}
            onReady={scheduleProductPreload}
            onStateChange={handleStateChange}
          >
            <Stack.Navigator
              detachInactiveScreens={false}
              screenOptions={{
                headerMode: "float",
                headerShadowVisible: false,
                headerStyleInterpolator: headerContentFadeInterpolator,
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                transitionSpec: {
                  open: FAST_TRANSITION_SPEC,
                  close: FAST_TRANSITION_SPEC,
                },
                cardShadowEnabled: false,
                cardOverlayEnabled: false,
                cardStyle: {
                  backgroundColor: colors.backgroundPrimary,
                },
                headerStyle: {
                  backgroundColor: colors.primary,
                  elevation: 0,
                  shadowOpacity: 0,
                },
                headerTintColor: colors.onPrimary,
              }}
            >
              <Stack.Screen
                name="home"
                component={Home}
                options={{
                  headerLeft: () => null,
                  headerRight: () => null,
                  headerTitle: () => (
                    <Title color={colors.onPrimary}>{I18n.t("lists")}</Title>
                  ),
                }}
              />

              <Stack.Screen
                name="product"
                component={ProductTab}
                options={{
                  headerLeft: () => null,
                  headerTitle: () =>
                    isSearchingProduct ? (
                      <HeaderSearchInput
                        placeholder={I18n.t("search")}
                        onChangeText={setProductSearch}
                      />
                    ) : (
                      <Title color={colors.onPrimary}>
                        {I18n.t("products")}
                      </Title>
                    ),
                  headerRight: () =>
                    isSearchingProduct ? (
                      <TouchableHighlight
                        underlayColor={colors.secondary}
                        style={{ marginRight: 20 }}
                        onPress={handleClearProductSearch}
                      >
                        <FontAwesome
                          name="times"
                          size={25}
                          color={colors.onPrimary}
                        />
                      </TouchableHighlight>
                    ) : (
                      <TouchableHighlight
                        underlayColor={colors.primary}
                        style={{ marginLeft: 20, marginRight: 20 }}
                        onPress={() => setIsSearchingProduct(true)}
                      >
                        <FontAwesome
                          name="search"
                          size={25}
                          color={colors.onPrimary}
                        />
                      </TouchableHighlight>
                    ),
                }}
              />

              <Stack.Screen
                name="Items"
                component={Items}
                options={{
                  headerLeft: () => headerOptions.left,
                  headerTitle: () => headerOptions.name,
                  headerRight: () => headerOptions.right,
                }}
              />

              <Stack.Screen
                name="ItemsArchived"
                component={ItemsArchived}
                options={{
                  headerLeft: () => headerOptions.left,
                  headerTitle: () => headerOptions.name,
                  headerRight: () => headerOptions.right,
                }}
              />

              <Stack.Screen
                name="history"
                component={History}
                options={{
                  headerTitle: () => (
                    <Title color={colors.onPrimary}>
                      {I18n.t("historic")}
                    </Title>
                  ),
                  headerLeft: () => null,
                }}
              />

              <Stack.Screen
                name="config"
                component={ConfigScreen}
                options={{
                  headerTitle: () => (
                    <Title color={colors.onPrimary}>
                      {I18n.t("settings")}
                    </Title>
                  ),
                  headerLeft: () => (
                    <TouchableHighlight
                      underlayColor={colors.primary}
                      style={{ marginLeft: 20, marginRight: 10 }}
                      onPress={() => {
                        if (navigationRef.isReady()) {
                          navigationRef.navigate("home");
                        }
                        setActiveRoute("home");
                      }}
                    >
                      <FontAwesome
                        name="angle-left"
                        size={35}
                        color={colors.onPrimary}
                      />
                    </TouchableHighlight>
                  ),
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </NavigationIndependentTree>
      </View>

      <BottomSheet {...bottomSheetProps} />

      <SafeAreaView
        edges={["bottom"]}
        style={{
          backgroundColor: colors.backgroundBottomNavigation,
          zIndex: 10,
        }}
      >
        <BottomNavigation routes={routes} active={activeBottomTab} />
      </SafeAreaView>
    </View>
  );
});

export const MainLayout: React.FC = () => (
  <LayoutProvider>
    <MainLayoutInner />
  </LayoutProvider>
);

export default MainLayout;
