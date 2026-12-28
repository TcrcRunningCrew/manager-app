import { StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "@/theme/tokens";

export function AdminGate() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🔒</Text>
      <Text style={styles.title}>권한 없음</Text>
      <Text style={styles.body}>관리자만 접근할 수 있는 화면입니다.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing["2xl"],
  },
  emoji: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.title3.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  body: {
    fontSize: typography.body.fontSize,
    color: colors.textTertiary,
    textAlign: "center",
  },
});
