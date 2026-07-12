import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/client';
import { setTokenStore, clearTokens, onLogout, getTokenVersion } from './token-store';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  role: string;
  isEmailVerified?: boolean;
  subscription?: {
    tier: string;
    status: string;
    currentPeriodEnd: string;
  };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; referralCode?: string }) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  hydrateFromStorage: () => void;
}

function syncTokens(access: string | null, refresh: string | null) {
  setTokenStore(access, refresh);
}

let _loadUserInFlight = false;
let _hydrated = false;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: true,

      setTokens: (accessToken: string, refreshToken: string) => {
        set({ accessToken, refreshToken, isAuthenticated: true });
        syncTokens(accessToken, refreshToken);
      },

      setUser: (user: User) => set({ user }),

      login: async (email: string, password: string) => {
        const { data } = await authApi.login({ email, password });
        const { accessToken, refreshToken } = data.data.tokens;
        set({
          user: data.data.user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
        syncTokens(accessToken, refreshToken);
      },

      register: async (registerData) => {
        const { data } = await authApi.register(registerData);
        const { accessToken, refreshToken } = data.data.tokens;
        set({
          user: data.data.user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
        syncTokens(accessToken, refreshToken);
      },

      logout: () => {
        const { refreshToken } = get();
        if (refreshToken) {
          authApi.logout(refreshToken).catch(() => {});
        }
        clearTokens();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      loadUser: async () => {
        if (_loadUserInFlight) return;
        _loadUserInFlight = true;
        const tokenVersionAtStart = getTokenVersion();
        try {
          const state = get();
          if (state.accessToken) {
            syncTokens(state.accessToken, state.refreshToken);
          }
          if (!get().accessToken) {
            set({ isLoading: false });
            return;
          }
          const { data } = await authApi.me();
          set({ user: data.data, isAuthenticated: true, isLoading: false });
        } catch {
          if (getTokenVersion() === tokenVersionAtStart) {
            clearTokens();
            set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isLoading: false });
          }
        } finally {
          _loadUserInFlight = false;
        }
      },

      hydrateFromStorage: () => {
        if (_hydrated) return;
        _hydrated = true;
        const state = get();
        if (state.accessToken) {
          syncTokens(state.accessToken, state.refreshToken);
        } else {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);

onLogout(() => {
  _loadUserInFlight = false;
  clearTokens();
  useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isLoading: false });
});
