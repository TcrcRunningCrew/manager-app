import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/atoms/Button";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { useAdminProxyCheckout } from "./hooks";
import { ACTIVITY_OPTIONS, LOCATION_OPTIONS, type AdminUser } from "./types";
import { ApiError, type CheckoutInput } from "@/lib/api";

function todayYMD(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function nowHM(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export interface ProxyCheckoutSheetProps {
  user: AdminUser;
  visible: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function ProxyCheckoutSheet({ user, visible, onClose, onDone }: ProxyCheckoutSheetProps) {
  const [participationDate, setParticipationDate] = useState(todayYMD());
  const [participationTime, setParticipationTime] = useState(nowHM());
  const [activation, setActivation] = useState<CheckoutInput["activation"]>("1");
  const [location, setLocation] = useState<CheckoutInput["location"]>("1");
  const [isFounder, setIsFounder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useAdminProxyCheckout();

  const handleSubmit = () => {
    setError(null);
    mutation.mutate(
      {
        accountId: user.accountId,
        input: { participationDate, participationTime, activation, location, isFounder },
      },
      {
        onSuccess: () => onDone(),
        onError: (err) => {
          setError(err instanceof ApiError ? err.message : "대리 출석 중 오류가 발생했습니다.");
        },
      }
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.center} pointerEvents="box-none">
        <SafeAreaView edges={["bottom"]} style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>대리 출석체크</Text>
          <Text style={styles.subtitle}>
            {user.name} ({user.birthYear}년생) 대신 출석 등록
          </Text>

          <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
            <InputField
              label="참여일"
              placeholder="YYYY-MM-DD"
              value={participationDate}
              onChangeText={setParticipationDate}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <InputField
              label="모임 개설 시간"
              placeholder="HH:mm"
              value={participationTime}
              onChangeText={setParticipationTime}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <SelectField
              label="운동종류"
              options={[...ACTIVITY_OPTIONS]}
              value={activation}
              onChange={(v) => setActivation(v as CheckoutInput["activation"])}
            />
            <SelectField
              label="장소"
              options={[...LOCATION_OPTIONS]}
              value={location}
              onChange={(v) => setLocation(v as CheckoutInput["location"])}
            />
            <View style={styles.founderRow}>
              <Text style={styles.founderLabel}>개설자 여부</Text>
              <Switch
                value={isFounder}
                onValueChange={setIsFounder}
                trackColor={{ false: colors.bgMuted, true: colors.accent }}
                thumbColor={colors.bgPrimary}
              />
            </View>
          </ScrollView>

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <View style={styles.actionButton}>
              <Button variant="secondary" size="full" onPress={onClose} disabled={mutation.isPending}>
                취소
              </Button>
            </View>
            <View style={styles.actionButton}>
              <Button size="full" onPress={handleSubmit} loading={mutation.isPending}>
                출석 등록
              </Button>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  center: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.bgPrimary,
    borderTopLeftRadius: radius["2xl"],
    borderTopRightRadius: radius["2xl"],
    paddingHorizontal: spacing["2xl"],
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    maxHeight: "88%",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.line,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.title3.fontSize,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.caption.fontSize,
    color: colors.textTertiary,
    marginTop: 3,
    marginBottom: spacing.lg,
  },
  form: {
    flexGrow: 0,
  },
  formContent: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  founderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  founderLabel: {
    fontSize: typography.body.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  errorBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,92,77,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,92,77,0.3)",
  },
  errorText: {
    color: colors.accentRed,
    fontSize: typography.caption.fontSize,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
});
