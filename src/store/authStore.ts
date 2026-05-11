import { create } from 'zustand';
import { authService } from '../services/authService';

interface User {
  id: string;
  name: string;
  mobile: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  updateProfile: async (data) => {
    set({ isLoading: true });
    try {
      if (data.name) {
        await authService.updateProfile({ full_name: data.name });
      }
      set((state) => ({
        user: state.user ? { ...state.user, ...data } : null
      }));
    } finally {
      set({ isLoading: false });
    }
  },
  logout: async () => {
    await authService.signOut();
    set({ user: null, isAuthenticated: false });
  },
}));
