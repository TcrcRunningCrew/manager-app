import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/atoms/Button";
import { InputField } from "@/components/atoms/InputField";
import { ApiError, setToken, signup as signupRequest } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors, spacing, typography } from "@/theme/tokens";

export default function SignupScreen() {
  const { refreshMe } = useAuth();
  const [name, setName] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await signupRequest({ name, birthYear, email });
      await setToken(res.token);
      await refreshMe();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.error ?? err.message);
      } else {
        setError("signup_failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>회원가입</Text>
        <Text style={styles.subtitle}>T.C.R.C에서 사용할 정보를 입력해주세요</Text>

        <View style={styles.form}>
          <InputField
            label="이름"
            value={name}
            onChangeText={setName}
            placeholder="홍길동"
            autoCapitalize="none"
          />
          <InputField
            label="출생연도"
            value={birthYear}
            onChangeText={setBirthYear}
            placeholder="1995"
            keyboardType="number-pad"
            maxLength={4}
          />
          <InputField
            label="이메일"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Button variant="primary" size="full" loading={isSubmitting} onPress={handleSubmit}>
            시작하기
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  content: {
    padding: spacing["2xl"],
    gap: spacing.xl,
  },
  title: {
    fontSize: typography.title1.fontSize,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  error: {
    fontSize: typography.caption.fontSize,
    color: colors.statusError,
  },
});
