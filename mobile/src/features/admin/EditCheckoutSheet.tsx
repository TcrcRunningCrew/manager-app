import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/atoms/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog";
import { InputField } from "@/components/atoms/InputField";
import { SelectField } from "@/components/atoms/SelectField";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { useDeleteAdminCheckout, useUpdateAdminCheckout } from "./hooks";
import { ACTIVITY_OPTIONS, LOCATION_OPTIONS, type RecentCheckout } from "./types";
import { ApiError } from "@/lib/api";

export interface EditCheckoutSheetProps {
  checkout: RecentCheckout;
  visible: boolean;
  onClose: () => void;
  onDone: () => void;
}

export function EditCheckoutSheet({ checkout, visible, onClose, onDone }: EditCheckoutSheetProps) {
  const [meetingDate, setMeetingDate] = useState(checkout.meeting_date);
  const [meetingTime, setMeetingTime] = useState(checkout.meeting_time ?? "");
  const [activation, setActivation] = useState(checkout.activation);
  const [location, setLocation] = useState(checkout.location);
  const [founder, setFounder] = useState(checkout.founder);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateMutation = useUpdateAdminCheckout();
  const deleteMutation = useDeleteAdminCheckout();
  const pending = updateMutation.isPending || deleteMutation.isPending;

  const handleSave = () => {
    setError(null);
    updateMutation.mutate(
      {
        id: String(checkout._id),
        input: {
          meeting_date: meetingDate,
          meeting_time: meetingTime ? meetingTime : null,
          activation,
          location,
          founder,
        },
      },
      {
        onSuccess: () => onDone(),
        onError: (err) => setError(err instanceof ApiError ? err.message : "수정 중 오류가 발생했습니다."),
      }
    );
  };

  const handleDelete = () => {
    setError(null);
    deleteMutation.mutate(String(checkout._id), {
      onSuccess: () => {
        setConfirmDelete(false);
        onDone();
      },
      onError: (err) => {
        setConfirmDelete(false);
        setError(err instanceof ApiError ? err.message : "삭제 중 오류가 발생했습니다.");
      },
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.center} pointerEvents="box-none">
        <SafeAreaView edges={["bottom"]} style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <Text style={styles.title}>출석 기록 수정</Text>
            <Text style={styles.subtitle}>
              {checkout.name} ({checkout.birthYear}년생)
            </Text>
          </View>

          <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
            <InputField
              label="참여일"
              placeholder="YYYY-MM-DD"
              value={meetingDate}
              onChangeText={setMeetingDate}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <InputField
              label="모임 개설 시간"
              placeholder="HH:mm"
              value={meetingTime ?? ""}
              onChangeText={setMeetingTime}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <SelectField
              label="운동종류"
              options={[...ACTIVITY_OPTIONS]}
              value={activation}
              onChange={setActivation}
            />
            <SelectField label="장소" options={[...LOCATION_OPTIONS]} value={location} onChange={setLocation} />
            <View style={styles.founderRow}>
              <Text style={styles.founderLabel}>개설자 여부</Text>
              <Switch
                value={founder}
                onValueChange={setFounder}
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
              <Button variant="secondary" size="full" onPress={onClose} disabled={pending}>
                취소
              </Button>
            </View>
            <View style={styles.actionButton}>
              <Button size="full" onPress={handleSave} loading={updateMutation.isPending}>
                저장
              </Button>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setConfirmDelete(true)}
            disabled={pending}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteButtonText}>이 출석 기록 삭제</Text>
          </Pressable>
        </SafeAreaView>
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        title="출석 기록 삭제"
        message="정말 삭제하시겠습니까? 되돌릴 수 없습니다."
        confirmText="삭제"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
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
    maxHeight: "90%",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.line,
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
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
  deleteButton: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    alignItems: "center",
  },
  deleteButtonText: {
    color: colors.accentRed,
    fontWeight: "600",
    fontSize: typography.body.fontSize,
  },
});
