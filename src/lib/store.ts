import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  full_name: string;
  email: string;
  role: "super_admin" | "admin" | "teacher" | "student";
  school_id: string | null;
  force_password_change?: boolean;
  profile_completed?: boolean;
  phone?: string;
  avatar?: string;
  student_id?: string;
  roll_number?: string;
  registration_number?: string;
  class?: string;
  section?: string;
  group_name?: string;
  shift?: string;
  gender?: string;
  dob?: string;
  blood_group?: string;
  religion?: string;
  nationality?: string;
  parent_name?: string;
  parent_phone?: string;
  address?: string;
  assigned_classes?: string;
  assigned_subjects?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  theme: 'dark' | 'light';
  setAuth: (user: User, token: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      theme: 'light',
      setAuth: (user, token) => set({ user, token }),
      setUser: (user) => set({ user }),
      logout: () => set({ user: null, token: null }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'dark' ? 'light' : 'dark' 
      })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "acekg-auth",
    }
  )
);
