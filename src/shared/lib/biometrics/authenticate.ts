import * as LocalAuthentication from 'expo-local-authentication';

export type AuthResult = { ok: true } | { ok: false; message: string };

// Ключ string, бо iOS може повернути код, якого немає в типах (missing_usage_description)
const errorMessages: Record<string, string> = {
  user_cancel: 'Ви скасували перевірку.',
  system_cancel: 'Перевірку перервала система.',
  app_cancel: 'Перевірку перервала система.',
  authentication_failed: 'Обличчя або відбиток не розпізнано.',
  lockout: 'Забагато невдалих спроб. Біометрію тимчасово заблоковано.',
  not_enrolled: 'На пристрої не налаштовано Face ID або Touch ID.',
  passcode_not_set: 'На пристрої не встановлено код-пароль.',
  user_fallback: 'Вхід через код-пароль тут вимкнено, потрібна біометрія.',
  not_available: 'Біометрія недоступна на цьому пристрої.',
  // Expo Go на iOS не має NSFaceIDUsageDescription, тому Face ID у ньому не працює
  missing_usage_description: 'Застосунку не дозволено Face ID: немає опису дозволу (NSFaceIDUsageDescription).',
};

// Питає Face ID / Touch ID. Якщо біометрії немає або вона не пройдена, доступ не відкриваємо.
export async function authenticateWithBiometrics(reason: string): Promise<AuthResult> {
  const [hasHardware, isEnrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  console.log(`[biometrics] сенсор: ${hasHardware}, налаштовано: ${isEnrolled}`);

  if (!hasHardware) return { ok: false, message: errorMessages.not_available };
  if (!isEnrolled) return { ok: false, message: errorMessages.not_enrolled };

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: reason,
    cancelLabel: 'Скасувати',
    // Тільки біометрія: без запасного входу через код-пароль пристрою
    disableDeviceFallback: true,
  });

  if (result.success) {
    console.log('[biometrics] перевірку пройдено');
    return { ok: true };
  }

  console.log(`[biometrics] не пройдено: ${result.error}`);
  return { ok: false, message: errorMessages[result.error] ?? `Помилка перевірки (${result.error}).` };
}
