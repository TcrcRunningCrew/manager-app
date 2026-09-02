import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme/tokens";
import type { YearMonth } from "@/features/ranking/month";

export interface MonthSelectorProps {
  currentMonth: YearMonth;
  onChangeMonth: (delta: number) => void;
  /** Disables the "next month" arrow (e.g. can't navigate into the future). */
  nextDisabled?: boolean;
}

export function MonthSelector({ currentMonth, onChangeMonth, nextDisabled = false }: MonthSelectorProps) {
  const monthLabel = String(currentMonth.month).padStart(2, "0");

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="이전 달"
        hitSlop={8}
        onPress={() => onChangeMonth(-1)}
        style={styles.iconButton}
      >
        <ChevronLeft size={18} color={colors.textPrimary} />
      </Pressable>

      <Text style={styles.label}>
        {currentMonth.year}
        <Text style={styles.labelDot}>.</Text>
        {monthLabel}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="다음 달"
        hitSlop={8}
        disabled={nextDisabled}
        onPress={() => onChangeMonth(1)}
        style={[styles.iconButton, nextDisabled && styles.iconButtonDisabled]}
      >
        <ChevronRight size={18} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg + 2,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonDisabled: {
    opacity: 0.35,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
    color: colors.textPrimary,
  },
  labelDot: {
    color: colors.textTertiary,
  },
});
