import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthUser {
  email: string;
  name: string;
}

interface AuthState {
  isLoggedIn: boolean;
  user: AuthUser | null;
  login: (email: string, name?: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isLoggedIn: false,
      user: null,
      login: (email, name = "Pelanggan Apotek") => {
        set({
          isLoggedIn: true,
          user: { email, name },
        });
      },
      logout: () => {
        set({
          isLoggedIn: false,
          user: null,
        });
      },
    }),
    {
      name: 'apotekkurnia-auth-storage',
    }
  )
);

export default useAuthStore;
