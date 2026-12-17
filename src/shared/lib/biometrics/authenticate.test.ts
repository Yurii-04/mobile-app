import * as LocalAuthentication from 'expo-local-authentication';

import { authenticateWithBiometrics } from './authenticate';

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));

const auth = LocalAuthentication as jest.Mocked<typeof LocalAuthentication>;

beforeEach(() => {
  jest.clearAllMocks();
  auth.hasHardwareAsync.mockResolvedValue(true);
  auth.isEnrolledAsync.mockResolvedValue(true);
});

test('немає сенсора: доступ закритий і системне вікно не показується', async () => {
  auth.hasHardwareAsync.mockResolvedValue(false);

  await expect(authenticateWithBiometrics('Доступ')).resolves.toEqual({
    ok: false,
    message: 'Біометрія недоступна на цьому пристрої.',
  });
  expect(auth.authenticateAsync).not.toHaveBeenCalled();
});

test('біометрію не налаштовано', async () => {
  auth.isEnrolledAsync.mockResolvedValue(false);

  const result = await authenticateWithBiometrics('Доступ');

  expect(result).toEqual({ ok: false, message: 'На пристрої не налаштовано Face ID або Touch ID.' });
});

test('успіх: питає тільки біометрію, без код-пароля', async () => {
  auth.authenticateAsync.mockResolvedValue({ success: true });

  await expect(authenticateWithBiometrics('Доступ до особистих даних')).resolves.toEqual({ ok: true });
  expect(auth.authenticateAsync).toHaveBeenCalledWith({
    promptMessage: 'Доступ до особистих даних',
    cancelLabel: 'Скасувати',
    disableDeviceFallback: true,
  });
});

test('код помилки перекладається українською', async () => {
  auth.authenticateAsync.mockResolvedValue({ success: false, error: 'user_cancel' });

  await expect(authenticateWithBiometrics('Доступ')).resolves.toEqual({
    ok: false,
    message: 'Ви скасували перевірку.',
  });
});

test('невідомий код показується як є', async () => {
  auth.authenticateAsync.mockResolvedValue({ success: false, error: 'weird_error' as never });

  const result = await authenticateWithBiometrics('Доступ');

  expect(result).toEqual({ ok: false, message: 'Помилка перевірки (weird_error).' });
});
