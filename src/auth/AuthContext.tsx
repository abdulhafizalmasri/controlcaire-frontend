import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import api from "../lib/axios";

import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "./tokenManager";

type User = {
  user_id: number;
  username: string;
  role: string;
  pharmacy_id: string | null;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;

  login: (
    username: string,
    password: string,
    rememberMe: boolean
  ) => Promise<void>;

  logout: () => Promise<void>;

  restoreSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

/*
===========================================================
GLOBAL REFRESH LOCK

This survives React StrictMode's fake mount/unmount cycle.
Only ONE refresh request can run at any time.
===========================================================
*/

let refreshPromise: Promise<{
  token: string;
  user: User;
}> | null = null;

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(
    getAccessToken()
  );

  const [loading, setLoading] = useState(true);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function restoreSession() {
    try {
      if (!refreshPromise) {
        refreshPromise = api
          .post("/auth/refresh")
          .then((res) => ({
            token: res.data.token,
            user: res.data.user,
          }))
          .finally(() => {
            refreshPromise = null;
          });
      }

      const result = await refreshPromise;

      if (!mountedRef.current) return;

      setAccessToken(result.token);

      setToken(result.token);

      setUser(result.user);
    } catch {
      if (!mountedRef.current) return;

      clearAccessToken();

      setToken(null);

      setUser(null);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  async function login(
    username: string,
    password: string,
    rememberMe: boolean
  ) {
    const res = await api.post("/auth/login", {
      username,
      password,
      rememberMe,
    });

    setAccessToken(res.data.token);

    setToken(res.data.token);

    setUser(res.data.user);
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore logout errors.
    }

    clearAccessToken();

    setToken(null);

    setUser(null);
  }

  useEffect(() => {
    void restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}