import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NoteItem, useNotes, type Note } from '@/entities/note';
import { useUserStore } from '@/entities/user';

import { NotesScreen } from './NotesScreen';

jest.mock('@/shared/lib/lifecycle', () => ({ useScreenFocusLog: jest.fn() }));

// SQLite у Jest немає, тому підміняємо хук з даними. NoteItem теж підміняємо простим
// компонентом без memo: так видно, скільки разів екран рендерить кожен рядок.
jest.mock('@/entities/note', () => ({
  useNotes: jest.fn(),
  NoteItem: jest.fn(({ note }: { note: { text: string } }) => {
    const { Text: RNText } = jest.requireActual('react-native');
    return <RNText>{note.text}</RNText>;
  }),
}));

const mockedUseNotes = useNotes as jest.Mock;
const mockedNoteItem = NoteItem as unknown as jest.Mock;

const notes: Note[] = [
  { id: 1, owner: 'Юрій', text: 'Купити молоко', createdAt: 1, updatedAt: 1 },
  { id: 2, owner: 'Юрій', text: 'Здати ЛР6', createdAt: 2, updatedAt: 2 },
];

const api = { add: jest.fn(), update: jest.fn(), remove: jest.fn() };

beforeEach(() => {
  jest.clearAllMocks();
  useUserStore.setState({ currentUser: 'Юрій' });
  mockedUseNotes.mockReturnValue({ notes, ...api });
});

test('додає нотатку з обрізаним текстом і очищає поле', async () => {
  await render(<NotesScreen />, { wrapper: GestureHandlerRootView });
  const input = screen.getByPlaceholderText('Текст нотатки');

  await fireEvent.changeText(input, '  Нова нотатка ');
  await fireEvent.press(screen.getByRole('button', { name: 'Додати' }));

  expect(api.add).toHaveBeenCalledWith('Нова нотатка');
  expect(input).toHaveDisplayValue('');
});

test('видалення рядка (дія «Видалити») видаляє саме цю нотатку', async () => {
  await render(<NotesScreen />, { wrapper: GestureHandlerRootView });

  // Свайп у Jest не відтворити, тому видаляємо так, як це зробив би VoiceOver
  const row = screen.getByLabelText('Здати ЛР6');
  await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'delete' } });

  expect(api.remove).toHaveBeenCalledWith(2);
  expect(api.remove).toHaveBeenCalledTimes(1);
});

test('порожній список показує підказку', async () => {
  mockedUseNotes.mockReturnValue({ notes: [], ...api });
  await render(<NotesScreen />, { wrapper: GestureHandlerRootView });

  expect(screen.getByText('Нотаток поки немає')).toBeOnTheScreen();
  expect(screen.queryByText(/Потягніть нотатку вліво/)).not.toBeOnTheScreen();
});

// Регресійний тест на оптимізацію з профілювання
test('набір тексту в полі не перемальовує рядки списку', async () => {
  await render(<NotesScreen />, { wrapper: GestureHandlerRootView });
  const rendersAfterMount = mockedNoteItem.mock.calls.length;
  expect(rendersAfterMount).toBe(2);

  const input = screen.getByPlaceholderText('Текст нотатки');
  for (const value of ['С', 'Си', 'Сир', 'Сиро', 'Сирок']) {
    await fireEvent.changeText(input, value);
  }

  expect(mockedNoteItem.mock.calls.length).toBe(rendersAfterMount);
});

test('нові об\'єкти з тими самими даними (після SELECT) теж не перемальовують рядки', async () => {
  const { rerender } = await render(<NotesScreen />, { wrapper: GestureHandlerRootView });
  const rendersAfterMount = mockedNoteItem.mock.calls.length;

  mockedUseNotes.mockReturnValue({ notes: notes.map((note) => ({ ...note })), ...api });
  await rerender(<NotesScreen />);

  expect(mockedNoteItem.mock.calls.length).toBe(rendersAfterMount);
});
