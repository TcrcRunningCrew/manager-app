import { forwardRef } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, radius, spacing, typography } from "@/theme/tokens";

export interface InputFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const InputField = forwardRef<TextInput, InputFieldProps>(
  ({ label, error, style, ...props }, ref) => {
    return (
      <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textTertiary}
          style={[styles.input, props.editable === false && styles.disabled, style]}
          {...props}
        />
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }
);
InputField.displayName = "InputField";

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
  input: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgInset,
    color: colors.textPrimary,
    fontSize: typography.body.fontSize,
  },
  disabled: {
    opacity: 0.8,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.statusError,
  },
});
