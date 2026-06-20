import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;   // Unique ID generated for guests, or firebase auth UID for admin
  name: string;
  role: 'guest' | 'admin';
  totalJaap?: number;
}

export interface AppSettings {
  logoUrl?: string;
  youtubeLink?: string;
  donationQrUrl?: string;
}

interface AppState {
  user: User | null;
  settings: AppSettings;
  isAdminUnlocked: boolean;
  language: 'en' | 'hi';
  setUser: (user: User | null) => void;
  setSettings: (settings: AppSettings) => void;
  unlockAdmin: (status: boolean) => void;
  setLanguage: (lang: 'en' | 'hi') => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      settings: {
        youtubeLink: 'https://www.youtube.com/embed/lCzGwuc_VuM',
      },
      isAdminUnlocked: false,
      language: 'en',
      setUser: (user) => set({ user }),
      setSettings: (settings) => set({ settings }),
      unlockAdmin: (status) => set({ isAdminUnlocked: status }),
      setLanguage: (language) => set({ language }),
      logout: () => set({ user: null, isAdminUnlocked: false }),
    }),
    {
      name: 'shree-hanumant-katha-kunj-storage',
      partialize: (state) => ({ user: state.user, language: state.language }), // only persist user info & language across reloads
    }
  )
);
