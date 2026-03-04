import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  name: string;
  onboarding_completed: boolean;
  subscription_plan: string;
}

interface Vita {
  level: number;
  xp: number;
  mood: string;
  energy: number;
  streak: number;
  coins: number;
  active_skin_shirt?: string;
  active_skin_jacket?: string;
  active_skin_glasses?: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  vita: Vita | null;
  isLoading: boolean;
  setAuth: (token: string, user: User) => void;
  updateUser: (user: Partial<User>) => void;
  setVita: (vita: Vita) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  vita: null,
  isLoading: true,
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user });
  },
  updateUser: (userData) => {
    set((state) => {
      const newUser = state.user ? { ...state.user, ...userData } : null;
      if (newUser) localStorage.setItem('user', JSON.stringify(newUser));
      return { user: newUser };
    });
  },
  setVita: (vita) => set({ vita }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null, vita: null });
  },
}));
