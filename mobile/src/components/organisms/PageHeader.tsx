import { ArrowLeft } from "lucide-react-native";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  bgColor?: string;
  right?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  showBack = false,
  bgColor = colors.accent,
  right,
}: PageHeaderProps) {
  return (
    <View style={[styles.header, { backgroundColor: bgColor }]}>
      <View style={styles.titleWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.right}>
        {right}
        {showBack && router.canGoBack() && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.backButton}
          >
            <ArrowLeft size={24} color={colors.textInverted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing["2xl"],
    paddingVertical: spacing.xl,
  },
  titleWrap: {
    flexShrink: 1,
  },
  title: {
    fontSize: typography.title3.fontSize,
    fontWeight: "700",
    color: colors.textInverted,
  },
  subtitle: {
    fontSize: typography.body.fontSize,
    fontWeight: "400",
    color: colors.textInverted,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  backButton: {
    padding: spacing.md,
    borderRadius: radius.full,
  },
});
