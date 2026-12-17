import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { deleteAuthToken, saveAuthToken } from '@/shared/lib/storage';

interface UserState {
  users: string[];
  currentUser: string | null;
  addUser: (name: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,

      addUser: async (name: string) => {
        const updated = [name, ...get().users.filter((u) => u !== name)].slice(0, 5);
        set({ users: updated, currentUser: name });
        // Зберігаємо сесійний токен у безпечне сховище
        await saveAuthToken(`jwt_mock_token_${Date.now()}`);
      },

      logout: async () => {
        set({ currentUser: null });
        await deleteAuthToken();
      },
    }),
    {
      // persist сам зберігає стан в AsyncStorage і читає його при запуску
      name: '@users_history',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ users: state.users, currentUser: state.currentUser }),
    },
  ),
);
