import { ArrowUpRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";

export interface ActionCardProps {
  label: string;
  sub?: string;
  color?: string;
  onColor?: string;
  onPress?: () => void;
}

// Ported from src/components/atoms/ActionCard.tsx
export function ActionCard({
  label,
  sub,
  color = colors.accent,
  onColor = colors.textInverted,
  onPress,
}: ActionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: color },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: onColor }]}>{label}</Text>
        {sub && <Text style={[styles.sub, { color: onColor }]}>{sub}</Text>}
      </View>
      <View style={styles.iconWrap}>
        <ArrowUpRight size={16} color={onColor} strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.xl,
    paddingVertical: 20,
    paddingHorizontal: 22,
  },
  pressed: {
    opacity: 0.85,
  },
  textWrap: {
    flexDirection: "column",
    gap: 4,
    flexShrink: 1,
  },
  label: {
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 30,
  },
  sub: {
    fontSize: 13,
    fontWeight: "600",
    opacity: 0.78,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: "rgba(0,0,0,0.18)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
