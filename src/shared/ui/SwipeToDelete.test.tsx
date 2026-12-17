import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SwipeToDelete } from './SwipeToDelete';

test('показує вміст рядка', async () => {
  await render(
    <SwipeToDelete onDelete={jest.fn()}>
      <Text>Купити молоко</Text>
    </SwipeToDelete>,
    // Як і в App.tsx, жести працюють тільки всередині GestureHandlerRootView
    { wrapper: GestureHandlerRootView },
  );

  expect(screen.getByText('Купити молоко')).toBeOnTheScreen();
});

test('поки рядок не потягнули, кнопку «Видалити» натиснути не можна', async () => {
  const onDelete = jest.fn();
  await render(
    <SwipeToDelete onDelete={onDelete}>
      <Text>Купити молоко</Text>
    </SwipeToDelete>,
    // Як і в App.tsx, жести працюють тільки всередині GestureHandlerRootView
    { wrapper: GestureHandlerRootView },
  );

  // Кнопка вже є в дереві, але схована під рядком і має pointerEvents: 'none'.
  // RNTL це враховує, тому випадкове натискання нічого не видаляє.
  const button = screen.getByRole('button', { name: 'Видалити' });
  await fireEvent.press(button);

  expect(onDelete).not.toHaveBeenCalled();
});

test('видалити можна і без свайпу, через дію доступності (для VoiceOver)', async () => {
  const onDelete = jest.fn();
  await render(
    <SwipeToDelete label="Купити молоко" onDelete={onDelete}>
      <Text>Купити молоко</Text>
    </SwipeToDelete>,
    // Як і в App.tsx, жести працюють тільки всередині GestureHandlerRootView
    { wrapper: GestureHandlerRootView },
  );

  const row = screen.getByLabelText('Купити молоко');
  expect(row.props.accessibilityActions).toEqual([{ name: 'delete', label: 'Видалити' }]);

  await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'delete' } });

  expect(onDelete).toHaveBeenCalledTimes(1);
});
