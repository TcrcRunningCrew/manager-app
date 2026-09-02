import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "@/components/organisms/PageHeader";
import { ActivityRow } from "@/features/admin/ActivityRow";
import { AdminGate } from "@/features/admin/AdminGate";
import { EditCheckoutSheet } from "@/features/admin/EditCheckoutSheet";
import { useAdminCheckouts } from "@/features/admin/hooks";
import type { RecentCheckout } from "@/features/admin/types";
import { useAuth } from "@/lib/auth";
import { colors, radius, spacing, typography } from "@/theme/tokens";

export default function AdminActivityScreen() {
  const { user: me } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<RecentCheckout | null>(null);

  const filter = useMemo(() => ({ from, to }), [from, to]);
  const checkoutsQuery = useAdminCheckouts(filter);

  if (!me?.isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <PageHeader title="최근 출석" showBack />
        <AdminGate />
      </SafeAreaView>
    );
  }

  const items = checkoutsQuery.data?.pages.flatMap((p) => p.items) ?? [];
  const hasFilter = !!from || !!to;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="최근 출석" subtitle="행을 탭하면 수정/삭제" showBack />

      <View style={styles.filterBar}>
        <TextInput
          value={from}
          onChangeText={setFrom}
          placeholder="시작일 YYYY-MM-DD"
          placeholderTextColor={colors.textTertiary}
          style={styles.filterInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={styles.filterSep}>~</Text>
        <TextInput
          value={to}
          onChangeText={setTo}
          placeholder="종료일 YYYY-MM-DD"
          placeholderTextColor={colors.textTertiary}
          style={styles.filterInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
      {hasFilter && (
        <View style={styles.filterMeta}>
          <Text style={styles.filterMetaText}>
            {from || "처음"} ~ {to || "오늘"} · {items.length}건 로드
          </Text>
        </View>
      )}

      {checkoutsQuery.isLoading ? (
        <ActivityIndicator color={colors.accent} style={styles.loading} />
      ) : checkoutsQuery.isError ? (
        <Text style={styles.errorText}>출석 기록을 불러오지 못했습니다.</Text>
      ) : items.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            {hasFilter ? "선택한 기간에 출석 기록이 없습니다." : "출석 기록이 없습니다."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item._id)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => <ActivityRow item={item} onPress={() => setEditing(item)} />}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (checkoutsQuery.hasNextPage && !checkoutsQuery.isFetchingNextPage) {
              checkoutsQuery.fetchNextPage();
            }
          }}
          ListFooterComponent={
            checkoutsQuery.isFetchingNextPage ? (
              <ActivityIndicator color={colors.accent} style={styles.footerLoading} />
            ) : null
          }
        />
      )}

      {editing && (
        <EditCheckoutSheet
          checkout={editing}
          visible={!!editing}
          onClose={() => setEditing(null)}
          onDone={() => setEditing(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgSurface,
  },
  filterInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.caption.fontSize,
    paddingVertical: spacing.sm,
  },
  filterSep: {
    color: colors.textTertiary,
    fontSize: typography.caption.fontSize,
  },
  filterMeta: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  filterMetaText: {
    color: colors.textTertiary,
    fontSize: 11,
  },
  loading: {
    marginTop: spacing["2xl"],
  },
  footerLoading: {
    paddingVertical: spacing.xl,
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
    height: spacing.sm,
  },
});
