import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "@/components/organisms/PageHeader";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { AdminGate } from "@/features/admin/AdminGate";
import {
  useAdminPushStatus,
  useAdminSendTestPush,
  usePushStatus,
} from "@/features/admin/hooks";
import { registerForPushNotificationsAsync } from "@/lib/push";
import { useAuth } from "@/lib/auth";
import { colors, spacing, typography } from "@/theme/tokens";

export default function AdminPushScreen() {
  const { user: me } = useAuth();
  const pushStatusQuery = usePushStatus();
  const adminPushStatusQuery = useAdminPushStatus();
  const sendTestMutation = useAdminSendTestPush();

  const [enabling, setEnabling] = useState(false);
  const [enableError, setEnableError] = useState<string | null>(null);
  const [testMessage, setTestMessage] = useState<string | null>(null);

  if (!me?.isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageHeader title="알림 설정" showBack />
        <AdminGate />
      </SafeAreaView>
    );
  }

  const handleEnable = async () => {
    setEnabling(true);
    setEnableError(null);
    try {
      const token = await registerForPushNotificationsAsync();
      if (!token) {
        setEnableError("알림 권한을 허용하거나 실기기에서 다시 시도해주세요.");
      } else {
        await pushStatusQuery.refetch();
      }
    } catch {
      setEnableError("알림 등록에 실패했습니다.");
    } finally {
      setEnabling(false);
    }
  };

  const handleTest = () => {
    setTestMessage(null);
    sendTestMutation.mutate(undefined, {
      onSuccess: () => setTestMessage("✅ 전송 완료!"),
      onError: () => setTestMessage("❌ 실패"),
      onSettled: () => setTimeout(() => setTestMessage(null), 4000),
    });
  };

  const admins = adminPushStatusQuery.data ?? [];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="알림 설정" subtitle="푸시 알림 등록/테스트" showBack />
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>내 알림 설정</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>이 기기</Text>
            {pushStatusQuery.isLoading ? (
              <ActivityIndicator color={colors.accent} size="small" />
            ) : (
              <Text style={styles.rowValue}>
                {pushStatusQuery.data ? "🔔 등록됨" : "🔕 미등록"}
              </Text>
            )}
          </View>
          {enableError && <Text style={styles.errorText}>{enableError}</Text>}
          <Button onPress={handleEnable} loading={enabling} disabled={enabling}>
            이 기기 알림 켜기
          </Button>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>테스트 발송</Text>
          <Text style={styles.helperText}>등록된 모든 운영진에게 테스트 푸시를 발송합니다.</Text>
          {testMessage && <Text style={styles.testMessage}>{testMessage}</Text>}
          <Button
            variant="secondary"
            onPress={handleTest}
            loading={sendTestMutation.isPending}
            disabled={sendTestMutation.isPending}
          >
            테스트 알림 보내기
          </Button>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>운영진 수신 현황</Text>
          {adminPushStatusQuery.isLoading ? (
            <ActivityIndicator color={colors.accent} size="small" />
          ) : adminPushStatusQuery.isError ? (
            <Text style={styles.errorText}>수신 현황을 불러오지 못했습니다.</Text>
          ) : admins.length === 0 ? (
            <Text style={styles.helperText}>운영진이 없습니다.</Text>
          ) : (
            <View style={styles.adminList}>
              {admins.map((a) => (
                <View key={a.accountId} style={styles.row}>
                  <Text style={styles.rowLabel}>{a.name}</Text>
                  <Text style={styles.rowValue}>{a.hasSub ? "🔔 수신 중" : "🔕 미설정"}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>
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
  },
  contentInner: {
    padding: spacing.xl,
    gap: spacing.xl,
    paddingBottom: spacing["3xl"],
  },
  card: {
    gap: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.title3.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
  },
  rowValue: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  helperText: {
    fontSize: typography.caption.fontSize,
    color: colors.textTertiary,
  },
  errorText: {
    fontSize: typography.caption.fontSize,
    color: colors.accentRed,
  },
  testMessage: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  adminList: {
    gap: spacing.md,
  },
});
