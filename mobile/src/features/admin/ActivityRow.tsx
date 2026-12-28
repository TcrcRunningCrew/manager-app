import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { ACTIVATION_MAP, ACTIVITY_EMOJI, LOCATION_MAP, type RecentCheckout } from "./types";

export interface ActivityRowProps {
  item: RecentCheckout;
  onPress: () => void;
}

export function ActivityRow({ item, onPress }: ActivityRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Text style={styles.emoji}>{ACTIVITY_EMOJI[item.activation] ?? "🏃"}</Text>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.birthYear}년생</Text>
          {item.founder && (
            <View style={styles.founderBadge}>
              <Text style={styles.founderBadgeText}>개설자</Text>
            </View>
          )}
        </View>
        <Text style={styles.detail}>
          {item.meeting_date}
          {item.meeting_time ? ` ${item.meeting_time}` : ""} · {LOCATION_MAP[item.location] ?? item.location} ·{" "}
          {ACTIVATION_MAP[item.activation] ?? item.activation}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  emoji: {
    fontSize: 20,
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  name: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: typography.body.fontSize,
  },
  meta: {
    color: colors.textTertiary,
    fontSize: typography.caption.fontSize,
  },
  founderBadge: {
    backgroundColor: "rgba(200,255,62,0.15)",
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 1,
  },
  founderBadgeText: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
  },
  detail: {
    color: colors.textTertiary,
    fontSize: typography.caption.fontSize,
    marginTop: 2,
  },
  chevron: {
    color: colors.textTertiary,
    fontSize: 16,
  },
});
