import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api.js";

const AuthContext = createContext(null);

function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message;
  return typeof message === "string" ? message : fallback;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user);
      setAuthError("");
    } catch (error) {
      setUser(null);
      setAuthError(
        error.response?.status === 401
          ? ""
          : getErrorMessage(error, "Could not check your sign-in. Please refresh the page."),
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = useCallback(async (details) => {
    const response = await api.post("/auth/register", details);
    setUser(response.data.user);
    setAuthError("");
    return response.data.user;
  }, []);

  const login = useCallback(async (details) => {
    const response = await api.post("/auth/login", details);
    setUser(response.data.user);
    setAuthError("");
    return response.data.user;
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const response = await api.post("/auth/google", { credential });
    setUser(response.data.user);
    setAuthError("");
    return response.data.user;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
    setAuthError("");
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      authError,
      register,
      login,
      loginWithGoogle,
      logout,
    }),
    [user, isLoading, authError, register, login, loginWithGoogle, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
