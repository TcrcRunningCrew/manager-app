import { useCallback } from "react";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { LogOut } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getMe } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { ActionCard } from "@/components/molecules/ActionCard";
import { MarqueeStrip } from "@/components/molecules/MarqueeStrip";
import { StatTile } from "@/components/atoms/StatTile";

// Ported from src/app/(main)/_components/HomeClient.tsx (logged-in state only;
// login screen, OAuth error banner, and PWA/in-app-browser guards are web-only concerns).
export function HomeScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });

  const monthlyParticipation = data?.monthlyParticipation ?? 0;
  const monthlyFounder = data?.monthlyFounder ?? 0;

  const handleLogout = useCallback(() => {
    signOut();
  }, [signOut]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Brand block */}
      <View style={styles.brandSection}>
        <View style={styles.brandRow}>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brandTitle}>T.C.R.C</Text>
            <Text style={styles.brandSubtitle}>러닝크루</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="로그아웃"
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <LogOut size={16} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.tagRow}>
          <Text style={styles.tag}>EST. 2024</Text>
          <Text style={styles.tag}>SEOUL · 탄천</Text>
          <View style={styles.liveTag}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {user?.name && <Text style={styles.greeting}>{user.name}님, 환영해요</Text>}
      </View>

      <MarqueeStrip />

      {/* Action cards + stats */}
      <View style={styles.content}>
        <View style={styles.actions}>
          <ActionCard
            label="출석체크"
            sub="오늘의 모임에 출석하기"
            color={colors.accentGreen}
            onColor="#fff"
            onPress={() => router.push("/checkout")}
          />
          <ActionCard
            label="QR 출석"
            sub="QR코드로 출석체크"
            color={colors.accentBlue}
            onColor="#fff"
            onPress={() => router.push("/checkout-qr")}
          />
          <ActionCard
            label="랭킹 확인"
            sub="참여 · 개설 · 월별 종합"
            color={colors.accentYellow}
            onColor="#231A00"
            onPress={() => router.push("/ranking")}
          />
          {user?.isAdmin && (
            <ActionCard
              label="관리자"
              sub="크루 관리"
              color={colors.bgMuted}
              onColor={colors.textPrimary}
              onPress={() => router.push("/admin")}
            />
          )}
        </View>

        {/* Stat tiles */}
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : (
          <View style={styles.statRow}>
            <View style={styles.statCol}>
              <StatTile label="이번 달 참여" value={monthlyParticipation} unit="회" />
            </View>
            <View style={styles.statCol}>
              <StatTile label="이번 달 개설" value={monthlyFounder} unit="회" />
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing["3xl"],
  },
  brandSection: {
    padding: spacing["2xl"],
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  content: {
    padding: spacing["2xl"],
    gap: spacing.xl,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  brandTextWrap: {
    gap: spacing.sm,
  },
  brandTitle: {
    fontSize: typography.hero.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  brandSubtitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  logoutButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.accentGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  tag: {
    fontSize: typography.caption.fontSize,
    fontWeight: "600",
    color: colors.textSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginLeft: spacing.xs,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.statusSuccess,
  },
  liveText: {
    fontSize: typography.caption.fontSize,
    fontWeight: "600",
    color: colors.textTertiary,
  },
  greeting: {
    fontSize: typography.title3.fontSize,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  actions: {
    gap: spacing.lg,
  },
  statRow: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  statCol: {
    flex: 1,
  },
  loadingWrap: {
    paddingVertical: spacing["2xl"],
    alignItems: "center",
  },
});
