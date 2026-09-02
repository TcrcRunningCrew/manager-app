import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "@/lib/auth";
import { usePushNotifications } from "@/lib/usePushNotifications";
import { colors } from "@/theme/tokens";

const queryClient = new QueryClient();

function RootNavigation() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  usePushNotifications(!!user?.isRegistered);

  useEffect(() => {
    if (isLoading) return;

    const onLogin = segments[0] === "login";
    const onSignup = segments[0] === "signup";

    if (!user) {
      if (!onLogin) router.replace("/login");
      return;
    }

    if (!user.isRegistered) {
      if (!onSignup) router.replace("/signup");
      return;
    }

    // 인증 + 등록 완료: login/signup 화면에만 있지 않으면 어디든 허용 (tabs, checkout-qr, admin/*)
    if (onLogin || onSignup) {
      router.replace("/(tabs)");
    }
  }, [user, isLoading, segments, router]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bgPrimary }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgPrimary } }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="checkout-qr" options={{ presentation: "card" }} />
      <Stack.Screen name="admin/users" />
      <Stack.Screen name="admin/activity" />
      <Stack.Screen name="admin/push" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="light" />
          <RootNavigation />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
