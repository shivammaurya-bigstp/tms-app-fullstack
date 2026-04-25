import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AuthResponse, FirmDto, LoginDto, SignupDto, UserDto } from '@tms/shared';
import { api } from './api';
import { FIRM_KEY, TOKEN_KEY, USER_KEY } from './storage';

interface AuthState {
  token: string | null;
  user: UserDto | null;
  firm: FirmDto | null;
}

interface AuthContextValue extends AuthState {
  signup: (dto: SignupDto) => Promise<void>;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readState(): AuthState {
  const token = localStorage.getItem(TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY);
  const firmRaw = localStorage.getItem(FIRM_KEY);
  return {
    token,
    user: userRaw ? (JSON.parse(userRaw) as UserDto) : null,
    firm: firmRaw ? (JSON.parse(firmRaw) as FirmDto) : null,
  };
}

function persist(res: AuthResponse): void {
  localStorage.setItem(TOKEN_KEY, res.token);
  localStorage.setItem(USER_KEY, JSON.stringify(res.user));
  if (res.firm) localStorage.setItem(FIRM_KEY, JSON.stringify(res.firm));
  else localStorage.removeItem(FIRM_KEY);
}

function clear(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(FIRM_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => readState());

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signup: async (dto) => {
        const { data } = await api.post<AuthResponse>('/auth/signup', dto);
        persist(data);
        setState({ token: data.token, user: data.user, firm: data.firm });
      },
      login: async (dto) => {
        const { data } = await api.post<AuthResponse>('/auth/login', dto);
        persist(data);
        setState({ token: data.token, user: data.user, firm: data.firm });
      },
      logout: () => {
        clear();
        setState({ token: null, user: null, firm: null });
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
