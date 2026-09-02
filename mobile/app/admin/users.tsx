import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "@/components/organisms/PageHeader";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog";
import { AdminGate } from "@/features/admin/AdminGate";
import { ProxyCheckoutSheet } from "@/features/admin/ProxyCheckoutSheet";
import { UserRow } from "@/features/admin/UserRow";
import { useAdminUsers, useUpdateAdminUser } from "@/features/admin/hooks";
import type { AdminUser } from "@/features/admin/types";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";

type PendingToggle = {
  user: AdminUser;
  field: "isAdmin" | "activation";
};

export default function AdminUsersScreen() {
  const { user: me } = useAuth();
  const usersQuery = useAdminUsers();
  const updateMutation = useUpdateAdminUser();

  const [query, setQuery] = useState("");
  const [proxyUser, setProxyUser] = useState<AdminUser | null>(null);
  const [pendingToggle, setPendingToggle] = useState<PendingToggle | null>(null);

  const users = usersQuery.data ?? [];

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        String(u.birthYear ?? "").includes(q)
    );
  }, [users, query]);

  if (!me?.isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageHeader title="회원 관리" showBack />
        <AdminGate />
      </SafeAreaView>
    );
  }

  const activeCount = users.filter((u) => u.activation).length;

  const confirmMessage = pendingToggle
    ? pendingToggle.field === "isAdmin"
      ? `${pendingToggle.user.name}님을 ${pendingToggle.user.isAdmin ? "운영진에서 해제" : "운영진으로 지정"}하시겠습니까?`
      : `${pendingToggle.user.name}님을 ${pendingToggle.user.activation ? "비활성화" : "활성화"}하시겠습니까?`
    : "";

  const handleConfirmToggle = () => {
    if (!pendingToggle) return;
    const { user, field } = pendingToggle;
    updateMutation.mutate(
      {
        accountId: user.accountId,
        input: field === "isAdmin" ? { isAdmin: !user.isAdmin } : { activation: !user.activation },
      },
      {
        onSettled: () => setPendingToggle(null),
      }
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="회원 관리" subtitle={`활성 ${activeCount}명 · 전체 ${users.length}명`} showBack />

      <View style={styles.searchBar}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="이름, 이메일, 년생으로 검색"
          placeholderTextColor={colors.textTertiary}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {usersQuery.isLoading ? (
        <ActivityIndicator color={colors.accent} style={styles.loading} />
      ) : usersQuery.isError ? (
        <Text style={styles.errorText}>회원 목록을 불러오지 못했습니다.</Text>
      ) : filteredUsers.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {query ? `"${query}" 검색 결과가 없습니다.` : "회원이 없습니다."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.accountId}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <UserRow
              user={item}
              isMe={item.accountId === me.id}
              disabled={updateMutation.isPending}
              onToggleAdmin={() => setPendingToggle({ user: item, field: "isAdmin" })}
              onToggleActivation={() => setPendingToggle({ user: item, field: "activation" })}
              onProxyCheckout={() => setProxyUser(item)}
            />
          )}
        />
      )}

      {proxyUser && (
        <ProxyCheckoutSheet
          user={proxyUser}
          visible={!!proxyUser}
          onClose={() => setProxyUser(null)}
          onDone={() => setProxyUser(null)}
        />
      )}

      <ConfirmDialog
        visible={!!pendingToggle}
        title="변경 확인"
        message={confirmMessage}
        loading={updateMutation.isPending}
        onConfirm={handleConfirmToggle}
        onCancel={() => setPendingToggle(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  searchBar: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  searchInput: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgSurface,
    color: colors.textPrimary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: typography.body.fontSize,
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
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing["2xl"],
  },
  emptyText: {
    color: colors.textTertiary,
    fontSize: typography.body.fontSize,
    textAlign: "center",
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["3xl"],
  },
  separator: {
    height: spacing.md,
  },
});
