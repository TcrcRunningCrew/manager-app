import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import type { AdminUser } from "./types";

export interface UserRowProps {
  user: AdminUser;
  isMe: boolean;
  disabled?: boolean;
  onToggleAdmin: () => void;
  onToggleActivation: () => void;
  onProxyCheckout: () => void;
}

export function UserRow({
  user,
  isMe,
  disabled = false,
  onToggleAdmin,
  onToggleActivation,
  onProxyCheckout,
}: UserRowProps) {
  return (
    <View style={[styles.card, user.isAdmin && styles.cardAdmin]}>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, user.isAdmin && styles.avatarAdmin]}>
          <Text style={styles.avatarEmoji}>{user.isAdmin ? "👑" : "🏃"}</Text>
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.meta}>{user.birthYear}년생</Text>
            {isMe && (
              <View style={styles.meBadge}>
                <Text style={styles.meBadgeText}>나</Text>
              </View>
            )}
          </View>
          <Text style={styles.email} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
        <View style={styles.toggles}>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>운영진</Text>
            <Switch
              value={!!user.isAdmin}
              onValueChange={onToggleAdmin}
              disabled={disabled}
              trackColor={{ false: colors.bgMuted, true: colors.accent }}
              thumbColor={colors.bgPrimary}
            />
          </View>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>활성</Text>
            <Switch
              value={!!user.activation}
              onValueChange={onToggleActivation}
              disabled={disabled}
              trackColor={{ false: colors.bgMuted, true: colors.accentGreen }}
              thumbColor={colors.bgPrimary}
            />
          </View>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onProxyCheckout}
        disabled={!user.activation}
        style={[styles.proxyButton, !user.activation && styles.proxyButtonDisabled]}
      >
        <Text style={styles.proxyButtonText}>🏃 대리 출석체크</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardAdmin: {
    borderColor: "rgba(200,255,62,0.3)",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarAdmin: {
    backgroundColor: "rgba(200,255,62,0.12)",
  },
  avatarEmoji: {
    fontSize: 18,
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
  meBadge: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 1,
  },
  meBadgeText: {
    color: colors.textInverted,
    fontSize: 10,
    fontWeight: "700",
  },
  email: {
    color: colors.textTertiary,
    fontSize: typography.caption.fontSize,
    marginTop: 2,
  },
  toggles: {
    gap: spacing.sm,
    alignItems: "flex-end",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  toggleLabel: {
    color: colors.textTertiary,
    fontSize: typography.caption.fontSize,
  },
  proxyButton: {
    width: "100%",
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgMuted,
    alignItems: "center",
  },
  proxyButtonDisabled: {
    opacity: 0.5,
  },
  proxyButtonText: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: typography.caption.fontSize,
  },
});
