import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import QRCode from "react-native-qrcode-svg";
import { PageHeader } from "@/components/organisms/PageHeader";
import { getCheckoutQr } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";

// Ported from src/app/(main)/checkout-qr/page.tsx
export default function CheckoutQrScreen() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["checkout-qr"],
    queryFn: getCheckoutQr,
  });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="T C R C" subtitle="QR출석체크" bgColor={colors.accentBlue} showBack />
      <View style={styles.content}>
        <View style={styles.qrWrap}>
          {isLoading && <ActivityIndicator color={colors.accentBlue} />}
          {isError && <Text style={styles.errorText}>QR 코드를 불러오지 못했습니다.</Text>}
          {data?.payload && (
            <View style={styles.qrCard}>
              <QRCode value={data.payload} size={256} ecl="H" color="#000000" backgroundColor="#ffffff" />
            </View>
          )}
        </View>

        {user && (
          <View style={styles.userCard}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  content: {
    flex: 1,
    padding: spacing["2xl"],
    paddingTop: spacing["3xl"],
  },
  qrWrap: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 280,
  },
  qrCard: {
    padding: spacing["2xl"],
    backgroundColor: "#ffffff",
    borderRadius: radius.lg,
  },
  errorText: {
    color: colors.statusError,
    fontSize: typography.body.fontSize,
  },
  userCard: {
    marginTop: spacing["3xl"],
    borderRadius: radius.lg,
    backgroundColor: colors.accentBlue,
    padding: spacing["2xl"],
    alignItems: "center",
    gap: spacing.sm,
  },
  userName: {
    fontSize: typography.title2.fontSize,
    fontWeight: "600",
    color: "#fff",
  },
  userEmail: {
    fontSize: typography.body.fontSize,
    color: "rgba(255,255,255,0.85)",
  },
});
