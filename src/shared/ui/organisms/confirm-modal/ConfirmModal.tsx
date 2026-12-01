import React from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { observer } from "mobx-react-lite";
import { useStores } from "src/context/StoreContext";
import { Button, ButtonWrapper, Text, Title2 } from "../../atoms";

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal = observer(
  ({
    visible,
    title,
    message,
    confirmText,
    cancelText,
    destructive = false,
    onConfirm,
    onCancel,
  }: ConfirmModalProps) => {
    const { ConfigRepository } = useStores();
    const colors = ConfigRepository.color;

    const confirmBackground = destructive
      ? colors.alert
      : colors.bottomSheetButtonAddBackground;
    const confirmBorder = destructive
      ? colors.alert
      : colors.bottomSheetButtonAddBorder;
    const confirmTextColor = destructive
      ? colors.white
      : colors.bottomSheetButtonAddText;

    return (
      <Modal
        transparent
        animationType="fade"
        visible={visible}
        onRequestClose={onCancel}
      >
        <Pressable style={styles.overlay} onPress={onCancel}>
          <Pressable
            style={[
              styles.dialog,
              {
                backgroundColor: colors.backgroundPrimary,
                borderColor: colors.itemListBackgroundBorder,
              },
            ]}
            onPress={(event) => event.stopPropagation()}
          >
            <Title2 color={colors.text}>{title}</Title2>
            <Text color={colors.textSecondary} style={styles.message}>
              {message}
            </Text>
            <View style={styles.actions}>
              <ButtonWrapper>
                <Button
                  text={cancelText}
                  radius
                  border={colors.bottomSheetButtonCancelBorder}
                  background={colors.bottomSheetButtonCancelBackground}
                  textColor={colors.bottomSheetButtonCancelText}
                  underlayColor={colors.bottomSheetButtonCancelUnderlay}
                  onPress={onCancel}
                />
              </ButtonWrapper>
              <ButtonWrapper>
                <Button
                  text={confirmText}
                  icon={destructive ? "trash" : undefined}
                  radius
                  border={confirmBorder}
                  background={confirmBackground}
                  textColor={confirmTextColor}
                  underlayColor={
                    destructive
                      ? `${colors.alert}CC`
                      : colors.bottomSheetButtonAddUnderlay
                  }
                  onPress={onConfirm}
                />
              </ButtonWrapper>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#00000088",
    paddingHorizontal: 20,
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  message: {
    marginTop: 12,
    marginBottom: 20,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
});

export default ConfirmModal;
