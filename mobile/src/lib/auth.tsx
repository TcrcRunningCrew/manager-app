import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import {
  ApiError,
  clearToken,
  getMe,
  getToken,
  loginWithKakao,
  setToken,
  unregisterPushToken,
  type MobileUser,
} from "@/lib/api";
import { clearStoredPushToken, getStoredPushToken } from "@/lib/push";

WebBrowser.maybeCompleteAuthSession();

const KAKAO_AUTHORIZATION_ENDPOINT = "https://kauth.kakao.com/oauth/authorize";
const KAKAO_REST_KEY = process.env.EXPO_PUBLIC_KAKAO_REST_KEY ?? "";

type AuthContextValue = {
  isLoading: boolean;
  user: MobileUser | null;
  signInWithKakao: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshMe: () => Promise<void>;
  lastError: string | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);

  const refreshMe = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await getMe();
      setUser(res.user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await clearToken();
        setUser(null);
      } else {
        throw err;
      }
    }
  }, []);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        await refreshMe();
      } finally {
        setIsLoading(false);
      }
    })();
  }, [refreshMe]);

  const signInWithKakao = useCallback(async () => {
    setLastError(null);
    const redirectUri = AuthSession.makeRedirectUri({ scheme: "tcrc" });

    const authRequest = new AuthSession.AuthRequest({
      clientId: KAKAO_REST_KEY,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      scopes: [],
    });

    const result = await authRequest.promptAsync({
      authorizationEndpoint: KAKAO_AUTHORIZATION_ENDPOINT,
    });

    if (result.type !== "success" || !result.params.code) {
      if (result.type === "error") {
        setLastError(result.error?.message ?? "kakao_login_failed");
      }
      return;
    }

    try {
      const res = await loginWithKakao({
        code: result.params.code,
        redirectUri,
      });
      await setToken(res.token);
      setUser(res.user);
    } catch (err) {
      if (err instanceof ApiError) {
        setLastError(err.error ?? err.message);
      } else {
        setLastError("kakao_login_failed");
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const storedToken = await getStoredPushToken();
      await unregisterPushToken(storedToken ?? undefined);
      await clearStoredPushToken();
    } catch {
      // best-effort: don't block sign-out on push cleanup
    }
    await clearToken();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ isLoading, user, signInWithKakao, signOut, refreshMe, lastError }),
    [isLoading, user, signInWithKakao, signOut, refreshMe, lastError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
