import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import {
  I18nManager,
  Platform,
  Pressable,
  StyleSheet,
  Text as RNText,
  View,
} from "react-native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  GestureDetector,
  type PanGestureActiveEvent,
  usePanGesture,
} from "react-native-gesture-handler";
import Animated, {
  ReduceMotion,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  isWorkletRuntime,
  scheduleOnRN,
  scheduleOnUI,
} from "react-native-worklets";
import type { SwipeableMethods } from "react-native-gesture-handler/lib/typescript/components/ReanimatedSwipeable";
import type { FontAwesomeIconName } from "src/types";

const DRAG_TOSS = 0.05;
const ACTIVE_OFFSET_X: [number, number] = [-22, 22];
const FAIL_OFFSET_Y: [number, number] = [-10, 10];

export interface SwipeableRowRef {
  handleCloseSwipeable: () => void;
  resetSwipeable: () => void;
}

export interface SwipeableRowProps {
  children: React.ReactNode;
  renderLeftActions?: (
    progress: SharedValue<number>,
    translation: SharedValue<number>,
    swipeableMethods: SwipeableMethods
  ) => React.ReactNode;
  renderRightActions?: (
    progress: SharedValue<number>,
    translation: SharedValue<number>,
    swipeableMethods: SwipeableMethods
  ) => React.ReactNode;
  rightActionsWidth?: number;
  leftActionsWidth?: number;
  rightThreshold?: number;
  leftThreshold?: number;
}

const SwipeableRowInner: React.ForwardRefRenderFunction<
  SwipeableRowRef,
  SwipeableRowProps
> = (
  {
    children,
    renderLeftActions,
    renderRightActions,
    rightActionsWidth = 200,
    leftActionsWidth = 0,
    rightThreshold,
    leftThreshold,
  },
  ref
) => {
  const [actionsMounted, setActionsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const appliedTranslation = useSharedValue<number>(0);
  const rowState = useSharedValue<number>(0);
  const actionsMountedSV = useSharedValue<boolean>(false);

  const hasRight = Boolean(renderRightActions);
  const hasLeft = Boolean(renderLeftActions);
  const maxRightWidth = hasRight ? rightActionsWidth : 0;
  const maxLeftWidth = hasLeft ? leftActionsWidth || 200 : 0;

  const syncOpenState = useCallback((open: boolean) => {
    setIsOpen(open);
  }, []);

  const mountActions = useCallback(() => {
    setActionsMounted(true);
  }, []);

  const animateRow = useCallback(
    (toValue: number, velocityX = 0) => {
      "worklet";
      const springConfig = {
        mass: 2,
        damping: 1000,
        stiffness: 700,
        velocity: velocityX,
        overshootClamping: true,
        reduceMotion: ReduceMotion.System,
      };

      const nextState = Math.sign(toValue);
      const wasOpen = rowState.value !== 0;
      const willBeOpen = nextState !== 0;

      appliedTranslation.value = withSpring(toValue, springConfig);
      rowState.value = nextState;

      if (wasOpen !== willBeOpen) {
        scheduleOnRN(syncOpenState, willBeOpen);
      }
    },
    [appliedTranslation, rowState, syncOpenState]
  );

  const resetOnUI = useCallback(() => {
    "worklet";
    const wasOpen = rowState.value !== 0;
    appliedTranslation.value = 0;
    rowState.value = 0;
    if (wasOpen) {
      scheduleOnRN(syncOpenState, false);
    }
  }, [appliedTranslation, rowState, syncOpenState]);

  const swipeableMethods = useMemo<SwipeableMethods>(
    () => ({
      close() {
        "worklet";
        if (isWorkletRuntime()) {
          animateRow(0);
          return;
        }
        scheduleOnUI(() => {
          animateRow(0);
        });
      },
      openLeft() {
        "worklet";
        if (!actionsMountedSV.value) {
          actionsMountedSV.value = true;
          scheduleOnRN(mountActions);
        }
        if (isWorkletRuntime()) {
          animateRow(maxLeftWidth);
          return;
        }
        scheduleOnUI(() => {
          animateRow(maxLeftWidth);
        });
      },
      openRight() {
        "worklet";
        if (!actionsMountedSV.value) {
          actionsMountedSV.value = true;
          scheduleOnRN(mountActions);
        }
        if (isWorkletRuntime()) {
          animateRow(-maxRightWidth);
          return;
        }
        scheduleOnUI(() => {
          animateRow(-maxRightWidth);
        });
      },
      reset() {
        "worklet";
        if (isWorkletRuntime()) {
          resetOnUI();
          return;
        }
        scheduleOnUI(() => {
          resetOnUI();
        });
      },
    }),
    [
      actionsMountedSV,
      animateRow,
      maxLeftWidth,
      maxRightWidth,
      mountActions,
      resetOnUI,
    ]
  );

  useImperativeHandle(
    ref,
    () => ({
      handleCloseSwipeable: () => {
        swipeableMethods.close();
      },
      resetSwipeable: () => {
        swipeableMethods.reset();
      },
    }),
    [swipeableMethods]
  );

  const handleActivate = useCallback(() => {
    "worklet";
    if (!actionsMountedSV.value) {
      actionsMountedSV.value = true;
      scheduleOnRN(mountActions);
    }
  }, [actionsMountedSV, mountActions]);

  const handleUpdate = useCallback(
    (event: PanGestureActiveEvent) => {
      "worklet";
      const startOffset =
        rowState.value === 1
          ? maxLeftWidth
          : rowState.value === -1
            ? -maxRightWidth
            : 0;

      const offsetDrag = event.translationX + startOffset;
      appliedTranslation.value = Math.min(
        Math.max(offsetDrag, -maxRightWidth),
        maxLeftWidth
      );
    },
    [appliedTranslation, maxLeftWidth, maxRightWidth, rowState]
  );

  const handleRelease = useCallback(
    (event: PanGestureActiveEvent) => {
      "worklet";
      const { velocityX, translationX } = event;
      const projected = translationX + DRAG_TOSS * velocityX;

      const effectiveLeftThreshold = leftThreshold
        ? Math.min(leftThreshold, maxLeftWidth * 0.8)
        : maxLeftWidth / 2;
      const effectiveRightThreshold = rightThreshold
        ? Math.min(rightThreshold, maxRightWidth * 0.8)
        : maxRightWidth / 2;

      let toValue = 0;

      if (rowState.value === 0) {
        if (maxLeftWidth > 0 && projected > effectiveLeftThreshold) {
          toValue = maxLeftWidth;
        } else if (maxRightWidth > 0 && projected < -effectiveRightThreshold) {
          toValue = -maxRightWidth;
        }
      } else if (rowState.value === 1) {
        if (projected > -effectiveLeftThreshold) {
          toValue = maxLeftWidth;
        }
      } else {
        if (projected < effectiveRightThreshold) {
          toValue = -maxRightWidth;
        }
      }

      animateRow(toValue, velocityX);
    },
    [
      animateRow,
      leftThreshold,
      maxLeftWidth,
      maxRightWidth,
      rightThreshold,
      rowState,
    ]
  );

  const panConfig = useMemo(
    () => ({
      activeOffsetX: ACTIVE_OFFSET_X,
      failOffsetY: FAIL_OFFSET_Y,
      onActivate: handleActivate,
      onUpdate: handleUpdate,
      onDeactivate: handleRelease,
    }),
    [handleActivate, handleRelease, handleUpdate]
  );

  const panGesture = usePanGesture(panConfig);

  const foregroundStyle = useAnimatedStyle(
    () => ({
      transform: [{ translateX: appliedTranslation.value }],
    }),
    Platform.OS === "web" ? [appliedTranslation] : undefined
  );

  return (
    <GestureDetector gesture={panGesture} touchAction="pan-y">
      <View style={styles.container}>
        {actionsMounted && renderLeftActions ? (
          <View
            pointerEvents={isOpen ? "auto" : "none"}
            style={styles.leftActions}
          >
            {renderLeftActions(
              appliedTranslation,
              appliedTranslation,
              swipeableMethods
            )}
          </View>
        ) : null}

        {actionsMounted && renderRightActions ? (
          <View
            pointerEvents={isOpen ? "auto" : "none"}
            style={styles.rightActions}
          >
            {renderRightActions(
              appliedTranslation,
              appliedTranslation,
              swipeableMethods
            )}
          </View>
        ) : null}

        <Animated.View style={foregroundStyle}>
          {children}
          {isOpen ? (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => swipeableMethods.close()}
            />
          ) : null}
        </Animated.View>
      </View>
    </GestureDetector>
  );
};

export const SwipeableRow = forwardRef(SwipeableRowInner);

export interface SwipeActionDescriptor {
  key: string;
  icon: FontAwesomeIconName;
  label: string;
  onPress: () => void;
}

export interface SwipeActionsPanelProps {
  width: number;
  actions: SwipeActionDescriptor[];
  iconColor: string;
  rippleColor: string;
}

export const SwipeActionsPanel = ({
  width,
  actions,
  iconColor,
  rippleColor,
}: SwipeActionsPanelProps) => {
  const itemWidthPercent =
    actions.length > 0 ? (`${100 / actions.length}%` as const) : "100%";

  return (
    <View style={{ width, height: "100%", overflow: "hidden" }}>
      <View style={styles.buttonView}>
        {actions.map((action) => (
          <Pressable
            key={action.key}
            style={[styles.buttonInner, { width: itemWidthPercent }]}
            android_ripple={{ color: rippleColor }}
            onPress={action.onPress}
          >
            <View style={styles.buttonContent}>
              <RNText style={[styles.buttonTextIcon, { color: iconColor }]}>
                <FontAwesome
                  size={18}
                  style={{ marginBottom: -3 }}
                  name={action.icon}
                />
              </RNText>
              <RNText style={[styles.buttonText, { color: iconColor }]}>
                {action.label}
              </RNText>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  leftActions: {
    ...StyleSheet.absoluteFill,
    flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    overflow: "hidden",
  },
  rightActions: {
    ...StyleSheet.absoluteFill,
    flexDirection: I18nManager.isRTL ? "row" : "row-reverse",
    overflow: "hidden",
  },
  buttonView: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
  },
  buttonInner: {
    height: "80%",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContent: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonTextIcon: {
    textAlign: "center",
  },
  buttonText: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 4,
  },
});

export default SwipeableRow;
