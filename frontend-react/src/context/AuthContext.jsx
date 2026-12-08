import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authApi, setUnauthorizedHandler } from "../services/api";

const AuthContext = createContext(null);

const SESSION_KEYS = [
  "currentUser",
  "isLoggedIn",
  "showWelcome",
  "token",
  "authToken",
  "jobVaultResumeId",
  "selectedResumeTemplate",
];

function readStoredSession() {
  const token = sessionStorage.getItem("token");
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";
  const showWelcome = sessionStorage.getItem("showWelcome") === "true";

  let user = null;
  try {
    user = JSON.parse(sessionStorage.getItem("currentUser") || "null");
  } catch {
    user = null;
  }

  if (!token || !isLoggedIn || !user) {
    return { token: null, user: null, showWelcome: false };
  }

  return { token, user, showWelcome };
}

export function AuthProvider({ children }) {
  const initial = readStoredSession();
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [showWelcome, setShowWelcome] = useState(initial.showWelcome);

  const clearSession = useCallback(() => {
    SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
    localStorage.removeItem("token");
    localStorage.removeItem("authToken");
    setToken(null);
    setUser(null);
    setShowWelcome(false);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    sessionStorage.setItem("token", nextToken);
    sessionStorage.setItem("currentUser", JSON.stringify(nextUser));
    sessionStorage.setItem("isLoggedIn", "true");
    sessionStorage.setItem("showWelcome", "true");
    setToken(nextToken);
    setUser(nextUser);
    setShowWelcome(true);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const result = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
      });
      persistSession(result.token, result.user);
      return result;
    },
    [persistSession]
  );

  const signup = useCallback(
    async ({ name, email, password }) => {
      const result = await authApi.signup({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      persistSession(result.token, result.user);
      return result;
    },
    [persistSession]
  );

  const googleLogin = useCallback(
    async (credential) => {
      const result = await authApi.googleLogin(credential);
      persistSession(result.token, result.user);
      return result;
    },
    [persistSession]
  );

  const clearWelcome = useCallback(() => {
    sessionStorage.removeItem("showWelcome");
    setShowWelcome(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      showWelcome,
      clearWelcome,
      login,
      signup,
      googleLogin,
      logout: clearSession,
    }),
    [
      token,
      user,
      showWelcome,
      clearWelcome,
      login,
      signup,
      googleLogin,
      clearSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
