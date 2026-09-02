import { router } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "@/components/organisms/PageHeader";
import { StatTile } from "@/components/atoms/StatTile";
import { AdminGate } from "@/features/admin/AdminGate";
import { useAdminCounts } from "@/features/admin/hooks";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";

type NavCardProps = {
  icon: string;
  title: string;
  detail: string;
  onPress: () => void;
};

function NavCard({ icon, title, detail, onPress }: NavCardProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.navCard}>
      <View style={styles.navIcon}>
        <Text style={styles.navIconText}>{icon}</Text>
      </View>
      <View style={styles.navInfo}>
        <Text style={styles.navTitle}>{title}</Text>
        <Text style={styles.navDetail} numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <Text style={styles.navChevron}>›</Text>
    </Pressable>
  );
}

export default function AdminScreen() {
  const { user } = useAuth();
  const countsQuery = useAdminCounts();

  if (!user?.isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageHeader title="관리자" />
        <AdminGate />
      </SafeAreaView>
    );
  }

  const counts = countsQuery.data;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="관리자" subtitle="T.C.R.C 운영진 전용" />
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {countsQuery.isLoading ? (
          <ActivityIndicator color={colors.accent} style={styles.loading} />
        ) : countsQuery.isError ? (
          <Text style={styles.errorText}>통계를 불러오지 못했습니다.</Text>
        ) : (
          <View style={styles.statGrid}>
            <View style={styles.statCell}>
              <StatTile
                label="활성 회원"
                value={counts?.usersActive ?? 0}
                unit={`/ ${counts?.usersTotal ?? 0}명`}
                accent
                color={colors.accent}
                onColor={colors.textInverted}
              />
            </View>
            <View style={styles.statCell}>
              <StatTile label="오늘 출석" value={counts?.meetingsToday ?? 0} unit="건" />
            </View>
            <View style={styles.statCell}>
              <StatTile label="최근 30일 출석" value={counts?.recentMeetings30d ?? 0} unit="건" />
            </View>
            <View style={styles.statCell}>
              <StatTile
                label="운영진 구독"
                value={counts?.adminsSubscribed ?? 0}
                unit={`/ ${counts?.adminsTotal ?? 0}명`}
              />
            </View>
          </View>
        )}

        <View style={styles.navList}>
          <NavCard
            icon="📋"
            title="최근 출석"
            detail={`최근 30일 ${counts?.recentMeetings30d ?? 0}건 · 오늘 ${counts?.meetingsToday ?? 0}건`}
            onPress={() => router.push("/admin/activity")}
          />
          <NavCard
            icon="👥"
            title="회원 관리"
            detail={`활성 ${counts?.usersActive ?? 0}명 · 전체 ${counts?.usersTotal ?? 0}명`}
            onPress={() => router.push("/admin/users")}
          />
          <NavCard
            icon="🔔"
            title="알림 설정"
            detail={`운영진 구독 ${counts?.adminsSubscribed ?? 0} / ${counts?.adminsTotal ?? 0}명`}
            onPress={() => router.push("/admin/push")}
          />
        </View>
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
  loading: {
    marginTop: spacing["2xl"],
  },
  errorText: {
    color: colors.accentRed,
    fontSize: typography.body.fontSize,
    textAlign: "center",
    marginTop: spacing["2xl"],
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  statCell: {
    width: "47%",
    flexGrow: 1,
  },
  navList: {
    gap: spacing.md,
  },
  navCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  navIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    backgroundColor: colors.bgMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  navIconText: {
    fontSize: 22,
  },
  navInfo: {
    flex: 1,
    minWidth: 0,
  },
  navTitle: {
    fontSize: typography.body.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  navDetail: {
    fontSize: typography.caption.fontSize,
    color: colors.textTertiary,
    marginTop: 3,
  },
  navChevron: {
    color: colors.textTertiary,
    fontSize: 18,
  },
});
