import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { authenticateWithBiometrics } from '@/shared/lib/biometrics';

import { BiometricGate } from './BiometricGate';

jest.mock('@/shared/lib/biometrics', () => ({ authenticateWithBiometrics: jest.fn() }));

const mockedAuth = authenticateWithBiometrics as jest.Mock;

beforeEach(() => {
  mockedAuth.mockReset();
});

const renderGate = () =>
  render(
    <BiometricGate reason="Доступ до особистих даних">
      <Text>Токен: secret</Text>
    </BiometricGate>,
  );

test('після успішної біометрії показує захищений вміст', async () => {
  mockedAuth.mockResolvedValue({ ok: true });

  await renderGate();

  expect(await screen.findByText('Токен: secret')).toBeOnTheScreen();
  expect(mockedAuth).toHaveBeenCalledWith('Доступ до особистих даних');
});

test('без біометрії вміст навіть не рендериться, видно причину і кнопку', async () => {
  mockedAuth.mockResolvedValue({ ok: false, message: 'Ви скасували перевірку.' });

  await renderGate();

  expect(await screen.findByText('Ви скасували перевірку.')).toBeOnTheScreen();
  expect(screen.queryByText('Токен: secret')).not.toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Розблокувати' })).toBeOnTheScreen();
});

test('повторна спроба через «Розблокувати» відкриває дані', async () => {
  mockedAuth.mockResolvedValueOnce({ ok: false, message: 'Обличчя або відбиток не розпізнано.' });
  mockedAuth.mockResolvedValueOnce({ ok: true });

  await renderGate();
  await fireEvent.press(await screen.findByRole('button', { name: 'Розблокувати' }));

  expect(await screen.findByText('Токен: secret')).toBeOnTheScreen();
  expect(mockedAuth).toHaveBeenCalledTimes(2);
});
