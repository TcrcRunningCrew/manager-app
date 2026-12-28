import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/organisms/PageHeader";
import { RankingList } from "@/components/organisms/RankingList";
import { SegmentedControl, type SegmentOption } from "@/components/molecules/SegmentedControl";
import { colors, spacing } from "@/theme/tokens";
import { ApiError, getRanking, type RankingType } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { addMonths, currentYearMonthKST, formatYM, isBeforeOrEqual, type YearMonth } from "@/features/ranking/month";

const SEGMENTS: SegmentOption<RankingType>[] = [
  { value: "overall", label: "종합" },
  { value: "participation", label: "참여" },
  { value: "founder", label: "파운더" },
];

const SCORE_LABELS: Record<RankingType, string> = {
  overall: "종합점수",
  participation: "참여횟수",
  founder: "개설횟수",
};

export default function RankingScreen() {
  const { user } = useAuth();
  const [type, setType] = useState<RankingType>("overall");
  const [currentMonth, setCurrentMonth] = useState<YearMonth>(() => currentYearMonthKST());

  const monthStr = formatYM(currentMonth);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["ranking", type, monthStr],
    queryFn: () => getRanking({ type, month: monthStr }).then((res) => res.items),
  });

  const changeMonth = useCallback((delta: number) => {
    setCurrentMonth((prev) => addMonths(prev, delta));
  }, []);

  const nextMonthDisabled = isBeforeOrEqual(currentYearMonthKST(), currentMonth);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="랭킹" subtitle="월별 크루 랭킹" />
      <View style={styles.segmentWrap}>
        <SegmentedControl options={SEGMENTS} value={type} onChange={setType} />
      </View>
      <RankingList
        items={data ?? []}
        scoreLabel={SCORE_LABELS[type]}
        currentMonth={currentMonth}
        onChangeMonth={changeMonth}
        nextMonthDisabled={nextMonthDisabled}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error instanceof ApiError ? error.message : undefined}
        onRetry={() => void refetch()}
        isRefreshing={isRefetching && !isLoading}
        onRefresh={() => void refetch()}
        meName={user?.name}
        meBirthYear={user ? Number(user.birthYear) : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  segmentWrap: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
});
