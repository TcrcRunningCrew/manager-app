import { useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { colors, radius, spacing, typography } from "@/theme/tokens";
import { Button } from "@/components/atoms/Button";

export interface DateTimeFieldProps {
  label?: string;
  mode: "date" | "time";
  /** "date" -> YYYY-MM-DD, "time" -> HH:mm */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function toDate(mode: "date" | "time", value: string): Date {
  if (mode === "date") {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y || 1970, (m || 1) - 1, d || 1);
  }
  const [h, min] = value.split(":").map(Number);
  const now = new Date();
  now.setHours(h || 0, min || 0, 0, 0);
  return now;
}

function fromDate(mode: "date" | "time", date: Date): string {
  if (mode === "date") {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
}

function formatDisplay(mode: "date" | "time", value: string): string {
  if (!value) return "";
  if (mode === "date") return value.replace(/-/g, ".");
  return value;
}

export function DateTimeField({
  label,
  mode,
  value,
  onChange,
  disabled = false,
}: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => toDate(mode, value));

  const openPicker = () => {
    if (disabled) return;
    setDraft(toDate(mode, value));
    setOpen(true);
  };

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") {
      setOpen(false);
      if (event.type === "set" && selected) {
        onChange(fromDate(mode, selected));
      }
      return;
    }
    if (selected) setDraft(selected);
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={openPicker}
        style={[styles.trigger, disabled && styles.disabled]}
      >
        <Text style={value ? styles.triggerText : styles.placeholderText}>
          {value ? formatDisplay(mode, value) : "선택"}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      {open && Platform.OS === "android" && (
        <DateTimePicker
          value={draft}
          mode={mode}
          display="default"
          is24Hour
          minuteInterval={mode === "time" ? 1 : undefined}
          onChange={handleChange}
        />
      )}

      {Platform.OS === "ios" && (
        <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />
          <View style={styles.sheet}>
            {label && <Text style={styles.sheetTitle}>{label}</Text>}
            <DateTimePicker
              value={draft}
              mode={mode}
              display="spinner"
              is24Hour
              textColor={colors.textPrimary}
              onChange={handleChange}
            />
            <View style={styles.sheetActions}>
              <View style={styles.sheetActionButton}>
                <Button variant="secondary" onPress={() => setOpen(false)}>
                  취소
                </Button>
              </View>
              <View style={styles.sheetActionButton}>
                <Button
                  onPress={() => {
                    onChange(fromDate(mode, draft));
                    setOpen(false);
                  }}
                >
                  확인
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "column",
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.body.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgInset,
  },
  disabled: {
    opacity: 0.5,
  },
  triggerText: {
    color: colors.textPrimary,
    fontSize: typography.body.fontSize,
  },
  placeholderText: {
    color: colors.textTertiary,
    fontSize: typography.body.fontSize,
  },
  chevron: {
    color: colors.textSecondary,
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    backgroundColor: colors.bgSurface,
    borderTopLeftRadius: radius["2xl"],
    borderTopRightRadius: radius["2xl"],
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["2xl"],
  },
  sheetTitle: {
    color: colors.textSecondary,
    fontSize: typography.caption.fontSize,
    fontWeight: "700",
    marginBottom: spacing.md,
  },
  sheetActions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  sheetActionButton: {
    flex: 1,
  },
});
