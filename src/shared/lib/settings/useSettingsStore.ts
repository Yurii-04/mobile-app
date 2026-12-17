import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ThemeMode } from '@/shared/config';

interface SettingsState {
  themeMode: ThemeMode;
  rememberMe: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setRememberMe: (value: boolean) => void;
}

// Налаштування не секретні, тому вони лежать в AsyncStorage
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'dark',
      rememberMe: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      setRememberMe: (rememberMe) => set({ rememberMe }),
    }),
    {
      name: '@app_settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ themeMode: state.themeMode, rememberMe: state.rememberMe }),
    },
  ),
);
