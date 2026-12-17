import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { useUserStore } from '@/entities/user';
import type { LoginScreenProps } from '@/shared/navigation';

import { LoginScreen } from './LoginScreen';

// useFocusEffect працює тільки всередині навігатора, а тут екран рендериться сам по собі
jest.mock('@/shared/lib/lifecycle', () => ({ useScreenFocusLog: jest.fn() }));

const navigate = jest.fn();
const props = { navigation: { navigate }, route: { key: 'Login', name: 'Login' } } as unknown as LoginScreenProps;

beforeEach(async () => {
  await AsyncStorage.clear();
  navigate.mockClear();
  useUserStore.setState({ users: [], currentUser: null });
});

test('updates username correctly', async () => {
  const { getByPlaceholderText } = await render(<LoginScreen {...props} />);
  const input = getByPlaceholderText("Введіть ваше ім'я");

  await fireEvent.changeText(input, 'Іван');

  expect(input.props.value).toBe('Іван');
});

test('кнопка «Увійти» неактивна, поки ім\'я порожнє або з пробілів', async () => {
  await render(<LoginScreen {...props} />);

  expect(screen.getByRole('button', { name: 'Увійти' })).toBeDisabled();

  await fireEvent.changeText(screen.getByPlaceholderText("Введіть ваше ім'я"), '   ');
  expect(screen.getByRole('button', { name: 'Увійти' })).toBeDisabled();
});

test('вхід зберігає користувача і відкриває головну з обрізаним ім\'ям', async () => {
  await render(<LoginScreen {...props} />);

  await fireEvent.changeText(screen.getByPlaceholderText("Введіть ваше ім'я"), '  Юрій ');
  await fireEvent.press(screen.getByRole('button', { name: 'Увійти' }));

  await waitFor(() => expect(navigate).toHaveBeenCalledWith('Home', { username: 'Юрій' }));
  expect(useUserStore.getState()).toMatchObject({ currentUser: 'Юрій', users: ['Юрій'] });
});

test('чернетка імені пишеться в AsyncStorage і відновлюється при наступному відкритті', async () => {
  const first = await render(<LoginScreen {...props} />);
  await fireEvent.changeText(screen.getByPlaceholderText("Введіть ваше ім'я"), 'Олена');
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('@login/username_draft', 'Олена');
  await first.unmount();

  await render(<LoginScreen {...props} />);

  expect(await screen.findByDisplayValue('Олена')).toBeOnTheScreen();
});

test('натискання на ім\'я з історії підставляє його в поле', async () => {
  useUserStore.setState({ users: ['Юрій', 'Олена'] });
  await render(<LoginScreen {...props} />);

  expect(screen.getByText('Останні входи')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('Олена'));

  expect(screen.getByPlaceholderText("Введіть ваше ім'я")).toHaveDisplayValue('Олена');
});
