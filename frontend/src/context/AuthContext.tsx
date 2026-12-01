import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  AuthContext,
  type AuthContextValue,
  type AuthUser,
} from "./auth-context";
import { apiClient, AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../utils/apiClient";
import { AUTH } from "../utils/apiEndPoints";

interface AuthResponse {
  status: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) return false;
  const user = value as Partial<AuthUser>;
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string"
  );
}

function readSavedSession(): { user: AuthUser | null; token: string | null } {
  try {
    const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    const savedUser = localStorage.getItem(AUTH_USER_KEY);
    if (savedToken && savedUser) {
      const parsedUser: unknown = JSON.parse(savedUser);
      if (isAuthUser(parsedUser))
        return { user: parsedUser, token: savedToken };
    }
    if (savedToken || savedUser) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch (error) {
    console.error("Unable to restore the saved authentication session.", error);
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    } catch (storageError) {
      console.error("Unable to clear the invalid saved session.", storageError);
    }
  }
  return { user: null, token: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState(readSavedSession);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const saveSession = useCallback((auth: AuthResponse["data"]) => {
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, auth.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(auth.user));
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      return error instanceof Error
        ? `Your browser could not save the session: ${error.message}`
        : "Your browser could not save the session.";
    }
    setAuthState({ token: auth.token, user: auth.user });
    return null;
  }, []);

  const authenticate = useCallback(
    async (url: string, body: Record<string, string>) => {
      setIsLoading(true);
      try {
        const result = await apiClient<AuthResponse>(url, {
          method: "POST",
          body,
          redirectOnUnauthorized: false,
        });
        if (result.error) return result.error;
        if (!result.data?.data?.token || !isAuthUser(result.data.data.user)) {
          return "The server returned an invalid authentication response.";
        }
        return saveSession(result.data.data);
      } finally {
        setIsLoading(false);
      }
    },
    [saveSession],
  );

  const login = useCallback(
    (email: string, password: string) =>
      authenticate(AUTH.LOGIN, { email, password }),
    [authenticate],
  );
  const signup = useCallback(
    (name: string, email: string, password: string) =>
      authenticate(AUTH.SIGNUP, { name, email, password }),
    [authenticate],
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    } catch (error) {
      console.error("Unable to clear the saved authentication session.", error);
    }
    setAuthState({ token: null, user: null });
    navigate("/login", { replace: true });
  }, [navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: authState.user,
      token: authState.token,
      isAuthenticated: Boolean(authState.user && authState.token),
      isLoading,
      login,
      signup,
      logout,
    }),
    [authState, isLoading, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
