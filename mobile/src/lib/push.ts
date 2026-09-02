import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { registerPushToken } from "@/lib/api";

const LAST_TOKEN_KEY = "tcrc_push_token";

/** Last Expo push token this device successfully registered, if any. */
export async function getStoredPushToken(): Promise<string | null> {
  return SecureStore.getItemAsync(LAST_TOKEN_KEY);
}

export async function setStoredPushToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(LAST_TOKEN_KEY, token);
}

export async function clearStoredPushToken(): Promise<void> {
  await SecureStore.deleteItemAsync(LAST_TOKEN_KEY);
}

// Foreground notifications: show alert/sound/badge while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Requests permission, obtains an Expo push token, and registers it with the
 * backend. Returns the token on success, or null if permission was denied,
 * the device is not physical, or the EAS projectId is missing.
 *
 * Never throws — all failures are logged and swallowed so callers (including
 * the admin "이 기기 알림 켜기" button) can treat null as "not enabled".
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log("[push] skipped: not a physical device");
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      lightColor: "#C8FF3E",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("[push] permission not granted");
    return null;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    console.log("[push] missing EAS projectId; cannot obtain push token");
    return null;
  }

  let token: string;
  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    token = tokenResponse.data;
  } catch (err) {
    console.log("[push] failed to get Expo push token", err);
    return null;
  }

  // Avoid re-posting an unchanged token to the backend on every app launch.
  const lastToken = await getStoredPushToken();
  if (lastToken === token) {
    return token;
  }

  try {
    const platform = Platform.OS === "ios" ? "ios" : "android";
    await registerPushToken({ token, platform });
    await setStoredPushToken(token);
  } catch (err) {
    console.log("[push] failed to register token with backend", err);
    return null;
  }

  return token;
}
