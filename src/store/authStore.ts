import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role?: "USER" | "ADMIN";
  phone?: string | null;
  avatarUrl?: string | null;
  addressStreet?: string | null;
  addressRtrw?: string | null;
  addressVillage?: string | null;
  addressDistrict?: string | null;
  addressCity?: string | null;
  addressProvince?: string | null;
}

interface AuthState {
  isLoggedIn: boolean;
  token: string | null;
  user: AuthUser | null;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      token: null,
      user: null,
      login: (token, user) => {
        set({
          isLoggedIn: true,
          token,
          user,
        });
      },
      logout: () => {
        set({
          isLoggedIn: false,
          token: null,
          user: null,
        });
      },
      updateUser: (partialUser) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...partialUser } });
        }
      },
    }),
    {
      name: 'apotekkurnia-auth-storage',
    }
  )
);

export default useAuthStore;
