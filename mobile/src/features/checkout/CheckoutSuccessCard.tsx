import { Check } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { Button } from "@/components/atoms/Button";
import type { CheckoutRankingData } from "./types";

export interface CheckoutSuccessCardProps {
  date: string; // YYYY-MM-DD
  locationLabel: string;
  activityLabel: string;
  rankingData: CheckoutRankingData | null;
  onClose: () => void;
  onViewRanking: () => void;
}

// Ported from src/app/(main)/checkout/_components/CheckoutSuccessModal.tsx
// (confetti animation dropped; content and layout preserved).
export function CheckoutSuccessCard({
  date,
  locationLabel,
  activityLabel,
  rankingData,
  onClose,
  onViewRanking,
}: CheckoutSuccessCardProps) {
  const formattedDate = date.replace(/-/g, ".");

  return (
    <View style={styles.card}>
      <View style={styles.headline}>
        <View style={styles.iconCircle}>
          <Check size={36} color={colors.textInverted} strokeWidth={3} />
        </View>
        <Text style={styles.title}>출석 완료</Text>
        <Text style={styles.meta}>
          {formattedDate} · {locationLabel} · {activityLabel}
        </Text>
      </View>

      {rankingData && (
        <View style={styles.statRow}>
          <View style={[styles.statTile, styles.statTileAccent]}>
            <Text style={styles.statLabelOnAccent}>이번 달 참여</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.statValueOnAccent}>
                {String(rankingData.monthlyCount).padStart(2, "0")}
              </Text>
              <Text style={styles.statUnitOnAccent}>회</Text>
            </View>
          </View>

          <View style={styles.statTile}>
            <Text style={styles.statLabel}>참여 랭킹</Text>
            {rankingData.participationRank != null ? (
              <View style={styles.statValueRow}>
                <Text style={styles.statValue}>{rankingData.participationRank}</Text>
                <Text style={styles.statUnit}>위</Text>
                <Text style={styles.statTotal}>/{rankingData.participationTotal}</Text>
              </View>
            ) : (
              <Text style={styles.statEmpty}>—</Text>
            )}
          </View>
        </View>
      )}

      {rankingData && (
        <View style={styles.founderRow}>
          <Text style={styles.founderLabel}>개설 랭킹</Text>
          {rankingData.founderRank != null ? (
            <Text style={styles.founderValue}>
              {rankingData.founderRank}위 / {rankingData.founderTotal}
            </Text>
          ) : (
            <Text style={styles.founderEmpty}>미개설</Text>
          )}
        </View>
      )}

      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <Button variant="ghost" onPress={onClose}>
            닫기
          </Button>
        </View>
        <View style={[styles.actionButton, { flex: 1.4 }]}>
          <Button onPress={onViewRanking}>랭킹 보기</Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgInset,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius["2xl"],
    padding: spacing["2xl"],
    gap: spacing.xl,
  },
  headline: {
    alignItems: "center",
    gap: spacing.md,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: radius.full,
    backgroundColor: colors.accentLime,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  meta: {
    fontSize: typography.caption.fontSize,
    fontWeight: "600",
    color: colors.textTertiary,
  },
  statRow: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  statTileAccent: {
    backgroundColor: colors.accentLime,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  statLabelOnAccent: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textInverted,
    opacity: 0.7,
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: spacing.xs,
  },
  statValue: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  statValueOnAccent: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.textInverted,
  },
  statUnit: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  statUnitOnAccent: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textInverted,
  },
  statTotal: {
    marginLeft: "auto",
    fontSize: 11,
    fontWeight: "700",
    color: colors.textTertiary,
  },
  statEmpty: {
    marginTop: spacing.xs,
    fontSize: 14,
    fontWeight: "700",
    color: colors.textTertiary,
  },
  founderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
  },
  founderLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  founderValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  founderEmpty: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textTertiary,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
});
