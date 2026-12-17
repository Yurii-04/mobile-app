import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import {
  getNotificationPermission,
  registerForPushNotificationsAsync,
  type PermissionState,
} from '@/shared/lib/notifications';

export function useNotificationPermission() {
  const [permission, setPermission] = useState<PermissionState | null>(null);

  const refresh = useCallback(() => {
    getNotificationPermission().then(setPermission);
  }, []);

  useEffect(() => {
    refresh();
    // Користувач міг увімкнути сповіщення в Параметрах і повернутись, тому перечитуємо
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const request = useCallback(async () => {
    const result = await registerForPushNotificationsAsync();
    setPermission(result);
    return result;
  }, []);

  const openSettings = useCallback(() => {
    void Linking.openSettings();
  }, []);

  return { permission, request, openSettings };
}
