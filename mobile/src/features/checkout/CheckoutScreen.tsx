import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { ApiError, checkout, type CheckoutInput } from "@/lib/api";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { Button } from "@/components/atoms/Button";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { DateTimeField } from "@/components/molecules/DateTimeField";
import { useAuth } from "@/lib/auth";
import { ACTIVITY_OPTIONS, LOCATION_OPTIONS, activationLabel, locationLabel } from "./constants";
import { todayYMDInKST, currentTimeKST } from "./time";
import { CheckoutSuccessCard } from "./CheckoutSuccessCard";
import type { CheckoutRankingData } from "./types";

type SuccessState = {
  date: string;
  locationLabel: string;
  activityLabel: string;
  rankingData: CheckoutRankingData | null;
};

// Ported from src/app/(main)/checkout/_components/CheckoutForm.tsx
export function CheckoutScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [participationDate, setParticipationDate] = useState(() => todayYMDInKST());
  const [participationTime, setParticipationTime] = useState(() => currentTimeKST());
  const [activation, setActivation] = useState<CheckoutInput["activation"]>("1");
  const [location, setLocation] = useState<CheckoutInput["location"]>("1");
  const [isFounder, setIsFounder] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const birthYear = useMemo(() => user?.birthYear ?? "", [user]);

  const resetForm = () => {
    setParticipationDate(todayYMDInKST());
    setParticipationTime(currentTimeKST());
    setActivation("1");
    setLocation("1");
    setIsFounder(false);
  };

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await checkout({
        participationDate,
        participationTime,
        activation,
        location,
        isFounder,
      });
      setSuccess({
        date: participationDate,
        locationLabel: locationLabel(location),
        activityLabel: activationLabel(activation),
        rankingData: (result.rankingData as CheckoutRankingData | undefined) ?? null,
      });
      queryClient.invalidateQueries({ queryKey: ["me"] });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("출석체크 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <CheckoutSuccessCard
          date={success.date}
          locationLabel={success.locationLabel}
          activityLabel={success.activityLabel}
          rankingData={success.rankingData}
          onClose={() => {
            setSuccess(null);
            resetForm();
            router.replace("/");
          }}
          onViewRanking={() => {
            setSuccess(null);
            resetForm();
            router.push("/ranking");
          }}
        />
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <InputField label="이름" value={user?.name ?? ""} editable={false} />
          <InputField label="년생" value={String(birthYear)} editable={false} keyboardType="number-pad" />

          <DateTimeField
            label="참여일"
            mode="date"
            value={participationDate}
            onChange={setParticipationDate}
          />

          <DateTimeField
            label="모임 개설 시간"
            mode="time"
            value={participationTime}
            onChange={setParticipationTime}
          />

          <SelectField
            label="운동종류"
            options={ACTIVITY_OPTIONS}
            value={activation}
            onChange={(v) => setActivation(v as CheckoutInput["activation"])}
          />

          <SelectField
            label="장소"
            options={LOCATION_OPTIONS}
            value={location}
            onChange={(v) => setLocation(v as CheckoutInput["location"])}
          />

          <View style={styles.founderRow}>
            <Text style={styles.founderLabel}>개설자 여부</Text>
            <Switch
              value={isFounder}
              onValueChange={setIsFounder}
              trackColor={{ false: colors.bgMuted, true: colors.accentGreen }}
              thumbColor="#fff"
            />
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.submitWrap}>
            <Button
              size="full"
              loading={isSubmitting}
              disabled={isSubmitting}
              onPress={handleSubmit}
            >
              {isSubmitting ? "처리 중..." : "출석 체크"}
            </Button>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing["2xl"],
    paddingBottom: spacing["3xl"],
  },
  form: {
    gap: spacing.xl,
  },
  founderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
  },
  founderLabel: {
    fontSize: typography.body.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.statusError,
    backgroundColor: colors.bgInset,
    borderWidth: 1,
    borderColor: colors.statusError,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  submitWrap: {
    marginTop: spacing.sm,
  },
});
