import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/auth.api';
import { setUnauthorizedHandler } from '../services/httpClient';
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../types/auth.types';

const SESSION_EXPIRED_MESSAGE = 'Your session has expired. Please sign in again.';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  register: (payload: RegisterRequest) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const wasAuthenticatedRef = useRef<boolean>(false);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  useEffect(() => {
    const unregister = setUnauthorizedHandler(() => {
      const hadActiveSession = wasAuthenticatedRef.current;
      wasAuthenticatedRef.current = false;
      setUser(null);
      if (hadActiveSession) {
        setSessionExpiredMessage(SESSION_EXPIRED_MESSAGE);
      }
    });

    return unregister;
  }, []);

  useEffect(() => {
    let active = true;

    fetchCurrentUser({ suppressUnauthorizedHandler: true })
      .then((response) => {
        if (active) {
          wasAuthenticatedRef.current = true;
          setUser(response.data.user);
        }
      })
      .catch(() => {
        if (active) {
          wasAuthenticatedRef.current = false;
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginRequest): Promise<AuthUser> => {
    const response = await loginUser(credentials);
    wasAuthenticatedRef.current = true;
    setUser(response.data.user);
    setSessionExpiredMessage(null);
    return response.data.user;
  }, []);

  const register = useCallback(async (payload: RegisterRequest): Promise<AuthUser> => {
    const response = await registerUser(payload);
    wasAuthenticatedRef.current = true;
    setUser(response.data.user);
    setSessionExpiredMessage(null);
    return response.data.user;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } catch {
      // Client-side session clearing still proceeds if network call fails or returns 401.
    } finally {
      wasAuthenticatedRef.current = false;
      setUser(null);
      setSessionExpiredMessage(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      sessionExpiredMessage,
      clearSessionExpiredMessage,
      login,
      register,
      logout,
    }),
    [
      user,
      isLoading,
      sessionExpiredMessage,
      clearSessionExpiredMessage,
      login,
      register,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
