import { useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { registerForPushNotificationsAsync } from "@/lib/push";

function routeForUrl(url: string | undefined): string {
  switch (url) {
    case "/admin/activity":
      return "/admin/activity";
    case "/admin/users":
      return "/admin/users";
    case "/admin":
      return "/(tabs)/admin";
    default:
      return "/(tabs)";
  }
}

/**
 * Registers this device for push notifications once per session (skipping
 * re-registration if the token hasn't changed since last time) and wires up
 * tap-to-navigate routing, including the cold-start case.
 */
export function usePushNotifications(enabled: boolean) {
  const router = useRouter();
  const hasRegisteredRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (hasRegisteredRef.current) return;
    hasRegisteredRef.current = true;

    (async () => {
      try {
        // registerForPushNotificationsAsync() already skips re-posting an
        // unchanged token to the backend (see src/lib/push.ts).
        await registerForPushNotificationsAsync();
      } catch (err) {
        console.log("[push] registration failed", err);
      }
    })();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    // Cold start: app was opened by tapping a notification.
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        const url = response?.notification.request.content.data?.url as string | undefined;
        if (url !== undefined) {
          router.push(routeForUrl(url) as never);
        }
      })
      .catch((err) => console.log("[push] getLastNotificationResponseAsync failed", err));

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url as string | undefined;
      router.push(routeForUrl(url) as never);
    });

    return () => subscription.remove();
  }, [enabled, router]);
}
