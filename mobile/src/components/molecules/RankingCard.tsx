import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "@/theme/tokens";

export interface RankingCardProps {
  rank: number;
  name: string;
  birthYear: number;
  score: number;
  isMe?: boolean;
}

export function RankingCard({ rank, name, birthYear, score, isMe = false }: RankingCardProps) {
  const isTopThree = rank <= 3;

  return (
    <View style={[styles.row, isMe && styles.rowMe]}>
      <View style={[styles.rankBadge, isTopThree && styles.rankBadgeTop]}>
        <Text style={[styles.rankText, isTopThree && styles.rankTextTop]}>{rank}</Text>
      </View>

      <View style={styles.nameWrap}>
        <Text style={styles.name} numberOfLines={1}>
          {name} <Text style={styles.birthYear}>&apos;{birthYear}</Text>
        </Text>
      </View>

      <Text style={styles.score}>{score}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.lg + 2,
    paddingHorizontal: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  rowMe: {
    backgroundColor: "rgba(200,255,62,0.08)",
  },
  rankBadge: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  rankBadgeTop: {
    backgroundColor: colors.accent,
  },
  rankText: {
    fontSize: 16,
    fontWeight: "700",
    fontStyle: "italic",
    color: colors.textSecondary,
  },
  rankTextTop: {
    color: colors.textInverted,
  },
  nameWrap: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  birthYear: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.textTertiary,
  },
  score: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
    minWidth: 56,
    textAlign: "right",
  },
});
