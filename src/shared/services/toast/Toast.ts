import ToastMessage from "react-native-toast-message";
import I18n from "i18n-js";
import type { IToast } from "./IToast";

class Toast implements IToast {
  showToast = (message: string): void => {
    ToastMessage.show({
      type: "success",
      text1: I18n.t(message),
      position: "top",
      topOffset: 56,
    });
  };
}

export const toastService = new Toast();
export default toastService;
