import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import type { InitialState } from '@react-navigation/native';

import { useUserStore } from '@/entities/user';
import { useSettingsStore } from '@/shared/lib/settings';
import { getAuthToken, useStoreHydrated } from '@/shared/lib/storage';

import { clearNavigationState, loadNavigationState } from '../navigation/navigationStateStorage';

type StartupResult = {
  isReady: boolean;
  initialState?: InitialState;
};

// Вирішує, з якого екрана почати: відновити сесію чи показати вхід
export function useAppStartup(): StartupResult {
  const settingsReady = useStoreHydrated(useSettingsStore);
  const usersReady = useStoreHydrated(useUserStore);
  const [result, setResult] = useState<StartupResult>({ isReady: false });

  useEffect(() => {
    if (!settingsReady || !usersReady) return;
    let active = true;

    const start = async () => {
      const { rememberMe } = useSettingsStore.getState();
      const { currentUser, logout } = useUserStore.getState();
      const token = await getAuthToken();

      let initialState: InitialState | undefined;

      if (rememberMe && currentUser && token) {
        console.log(`[session] запам'ятали ${currentUser}, токен є: відновлюю сесію`);
        if (Platform.OS !== 'web') {
          initialState = (await loadNavigationState()) ?? undefined;
        }
      } else {
        console.log("[session] «Запам'ятати мене» вимкнено або немає токена: починаємо з входу");
        if (currentUser || token) await logout();
        await clearNavigationState();
      }

      if (active) setResult({ isReady: true, initialState });
    };

    void start();
    return () => {
      active = false;
    };
  }, [settingsReady, usersReady]);

  return result;
}
