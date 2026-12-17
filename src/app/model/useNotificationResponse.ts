import { useEffect } from 'react';
import { StackActions } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';

import { useUserStore } from '@/entities/user';

import { navigationRef } from '../navigation/navigationRef';

// Реакція на натискання сповіщення. Хук повертає останню відповідь, навіть якщо
// застосунок був закритий і його відкрили саме натисканням на сповіщення.
export function useNotificationResponse(isNavigationReady: boolean) {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response || !isNavigationReady) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;

    const { title, data } = response.notification.request.content;
    console.log(`[notifications] натиснули «${title}», data: ${JSON.stringify(data)}`);

    const username = useUserStore.getState().currentUser;
    if (data?.screen === 'Home' && username) {
      // popTo повертає до вже відкритої Головної, а не кладе ще одну зверху (navigate у v7 поклав би)
      navigationRef.dispatch(StackActions.popTo('Home', { username }));
    }
    // Щоб та сама відповідь не спрацювала ще раз після перезапуску
    Notifications.clearLastNotificationResponse();
  }, [response, isNavigationReady]);
}
