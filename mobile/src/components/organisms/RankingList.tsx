import { useMemo } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { MonthSelector } from "@/components/molecules/MonthSelector";
import { RankingCard } from "@/components/molecules/RankingCard";
import type { RankingItem } from "@/lib/api";
import type { YearMonth } from "@/features/ranking/month";

export interface RankingListProps {
  items: RankingItem[];
  scoreLabel: string;
  currentMonth: YearMonth;
  onChangeMonth: (delta: number) => void;
  nextMonthDisabled: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  isRefreshing: boolean;
  onRefresh: () => void;
  meName?: string;
  meBirthYear?: number;
}

export function RankingList({
  items,
  scoreLabel,
  currentMonth,
  onChangeMonth,
  nextMonthDisabled,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  isRefreshing,
  onRefresh,
  meName,
  meBirthYear,
}: RankingListProps) {
  const myRank = useMemo(() => {
    if (!meName || meBirthYear == null) return undefined;
    const idx = items.findIndex((u) => u.name === meName && u.birthYear === meBirthYear);
    return idx === -1 ? undefined : idx + 1;
  }, [items, meName, meBirthYear]);

  return (
    <View style={styles.container}>
      <View style={styles.fixedArea}>
        <MonthSelector currentMonth={currentMonth} onChangeMonth={onChangeMonth} nextDisabled={nextMonthDisabled} />

        <View style={styles.myRankCard}>
          <Text style={styles.myRankLabel}>나의 랭킹</Text>
          <Text style={styles.myRankValue}>
            {myRank != null ? `${myRank}위 / ${items.length}명` : "랭킹없음"}
          </Text>
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, styles.rankCol]}>순위</Text>
          <Text style={[styles.tableHeaderText, styles.nameCol]}>이름 (년생)</Text>
          <Text style={[styles.tableHeaderText, styles.scoreCol]}>{scoreLabel}</Text>
        </View>
      </View>

      <View style={styles.listWrap}>
        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={colors.accent} />
          </View>
        ) : isError ? (
          <View style={styles.centerState}>
            <Text style={styles.errorText}>{errorMessage ?? "랭킹을 불러오지 못했습니다"}</Text>
            <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>다시 시도</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item, index) => `${item.name}-${item.birthYear}-${index}`}
            renderItem={({ item, index }) => (
              <RankingCard
                rank={index + 1}
                name={item.name}
                birthYear={item.birthYear}
                score={item.score}
                isMe={meName === item.name && meBirthYear === item.birthYear}
              />
            )}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                tintColor={colors.accent}
                colors={[colors.accent]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>데이터가 없습니다</Text>
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fixedArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
  myRankCard: {
    backgroundColor: colors.accent,
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  myRankLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.textInverted,
  },
  myRankValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textInverted,
    opacity: 0.82,
  },
  tableHeader: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.lg,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderBottomColor: colors.line,
    flexDirection: "row",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    marginBottom: -1,
  },
  tableHeaderText: {
    fontSize: typography.caption.fontSize,
    fontWeight: "600",
    color: colors.textTertiary,
  },
  rankCol: {
    width: 44,
  },
  nameCol: {
    flex: 1,
  },
  scoreCol: {
    width: 80,
    textAlign: "right",
  },
  listWrap: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  list: {
    flex: 1,
  },
  listContent: {
    backgroundColor: colors.bgSurface,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.lineSoft,
    paddingBottom: spacing["3xl"],
    flexGrow: 1,
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing["3xl"] * 2,
    gap: spacing.xl,
  },
  errorText: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
    textAlign: "center",
  },
  retryButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
  },
  retryButtonText: {
    fontSize: typography.body.fontSize,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  emptyState: {
    paddingVertical: spacing["3xl"],
    alignItems: "center",
  },
  emptyText: {
    fontSize: typography.body.fontSize,
    color: colors.textTertiary,
  },
});
