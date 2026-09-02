import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "@/theme/tokens";

export interface StatTileProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  onColor?: string;
  accent?: boolean;
}

export function StatTile({
  label,
  value,
  unit,
  color = colors.bgSurface,
  onColor = colors.textPrimary,
  accent = false,
}: StatTileProps) {
  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: color },
        !accent && styles.bordered,
      ]}
    >
      <Text style={[styles.label, { color: onColor }]}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: onColor }]}>{value}</Text>
        {unit && <Text style={[styles.unit, { color: onColor }]}>{unit}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xl + 2,
    minHeight: 120,
    justifyContent: "space-between",
  },
  bordered: {
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  label: {
    fontWeight: "700",
    fontSize: 13,
    lineHeight: 16,
    opacity: 0.92,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  value: {
    fontSize: 56,
    fontWeight: "700",
  },
  unit: {
    fontWeight: "700",
    fontSize: 14,
    opacity: 0.7,
  },
});
