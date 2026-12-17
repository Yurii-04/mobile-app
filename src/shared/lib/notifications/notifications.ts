import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type NotificationPermission = 'granted' | 'denied' | 'undetermined';

export type PermissionState = {
  status: NotificationPermission;
  // false означає, що система більше не покаже запит і дозвіл можна дати тільки в Параметрах
  canAskAgain: boolean;
};

// Як показувати сповіщення, коли застосунок відкритий. Викликається один раз при старті.
export function configureNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, // замість застарілого shouldShowAlert
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function getNotificationPermission(): Promise<PermissionState> {
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  return { status, canAskAgain };
}

// Питає дозвіл на сповіщення. Якщо користувач уже відмовив, iOS вдруге не питає,
// тому повторний запит не робимо і просто повертаємо поточний стан.
export async function registerForPushNotificationsAsync(): Promise<PermissionState> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Основний',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  if (!Device.isDevice) {
    console.log('[notifications] це симулятор: push-токен не отримати, локальні сповіщення працюють');
  }

  const current = await getNotificationPermission();
  if (current.status === 'granted' || !current.canAskAgain) {
    console.log(`[notifications] дозвіл: ${current.status}, запит не потрібен`);
    return current;
  }

  const { status, canAskAgain } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  console.log(`[notifications] користувач відповів на запит: ${status}`);
  return { status, canAskAgain };
}

type LocalNotification = {
  title: string;
  body: string;
  // null означає показати одразу
  seconds?: number | null;
  data?: Record<string, unknown>;
};

// Показує локальне сповіщення. Повертає false, якщо дозволу немає.
export async function scheduleLocalNotification({ title, body, seconds = null, data }: LocalNotification) {
  const { status } = await getNotificationPermission();
  if (status !== 'granted') {
    console.log(`[notifications] не показую «${title}»: дозволу немає (${status})`);
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger: seconds
      ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds }
      : null,
  });
  console.log(`[notifications] заплановано «${title}»${seconds ? ` через ${seconds} с` : ''}`);
  return true;
}
