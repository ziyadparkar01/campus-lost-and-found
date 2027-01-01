import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '../services/authService';
import type {
  LoginRequest,
  RegisterRequest,
  UserProfileDto,
} from '../types/api';

interface AuthContextValue {
  user: UserProfileDto | null;
  loading: boolean;
  googleEnabled: boolean;
  allowedEmailDomains: string[];
  login: (payload: LoginRequest) => Promise<UserProfileDto>;
  register: (payload: RegisterRequest) => Promise<UserProfileDto>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UserProfileDto | null>;
  setUser: (user: UserProfileDto | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfileDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [googleEnabled, setGoogleEnabled] = useState<boolean>(false);
  const [allowedEmailDomains, setAllowedEmailDomains] = useState<string[]>([]);

  const refreshUser = useCallback(async (): Promise<UserProfileDto | null> => {
    try {
      const me = await authService.getMe();
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const [meResult, providersResult] = await Promise.allSettled([
        authService.getMe(),
        authService.getProviders(),
      ]);

      if (!active) return;

      if (meResult.status === 'fulfilled') {
        setUser(meResult.value);
      } else {
        setUser(null);
      }

      if (providersResult.status === 'fulfilled') {
        setGoogleEnabled(Boolean(providersResult.value.googleEnabled));
        setAllowedEmailDomains(providersResult.value.allowedEmailDomains ?? []);
      }

      setLoading(false);
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginRequest) => {
    const loggedInUser = await authService.login(payload);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    return authService.register(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      googleEnabled,
      allowedEmailDomains,
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [
      user,
      loading,
      googleEnabled,
      allowedEmailDomains,
      login,
      register,
      logout,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
