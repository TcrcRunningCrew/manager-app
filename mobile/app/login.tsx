import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth";
import { colors, spacing, typography } from "@/theme/tokens";

const KAKAO_YELLOW = "#FEE500";

export default function LoginScreen() {
  const { signInWithKakao, lastError } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handlePress = async () => {
    setIsSigningIn(true);
    try {
      await signInWithKakao();
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>T.C.R.C</Text>
        <Text style={styles.tagline}>러닝크루 매니저</Text>
      </View>

      <View style={styles.footer}>
        {lastError === "email_required" && (
          <Text style={styles.errorText}>
            카카오 계정에 이메일 제공 동의가 필요합니다. 카카오 설정에서 이메일 제공에 동의한 후
            다시 시도해주세요.
          </Text>
        )}
        {lastError && lastError !== "email_required" && (
          <Text style={styles.errorText}>로그인에 실패했습니다. 다시 시도해주세요.</Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={handlePress}
          disabled={isSigningIn}
          style={({ pressed }) => [
            styles.kakaoButton,
            pressed && styles.kakaoButtonPressed,
            isSigningIn && styles.kakaoButtonDisabled,
          ]}
        >
          {isSigningIn ? (
            <ActivityIndicator color="#000000" />
          ) : (
            <Text style={styles.kakaoButtonText}>카카오로 시작하기</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    justifyContent: "space-between",
    paddingHorizontal: spacing["2xl"],
    paddingBottom: spacing["2xl"],
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  logo: {
    fontSize: typography.hero.fontSize,
    fontWeight: "700",
    color: colors.accent,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: typography.body.fontSize,
    color: colors.textSecondary,
  },
  footer: {
    gap: spacing.lg,
  },
  errorText: {
    fontSize: typography.caption.fontSize,
    color: colors.statusError,
    textAlign: "center",
  },
  kakaoButton: {
    height: 56,
    borderRadius: 12,
    backgroundColor: KAKAO_YELLOW,
    alignItems: "center",
    justifyContent: "center",
  },
  kakaoButtonPressed: {
    opacity: 0.85,
  },
  kakaoButtonDisabled: {
    opacity: 0.6,
  },
  kakaoButtonText: {
    color: "#000000",
    fontSize: typography.title3.fontSize,
    fontWeight: "700",
  },
});
