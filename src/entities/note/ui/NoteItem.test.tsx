import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Note } from '../model/types';
import { NoteItem } from './NoteItem';

const note: Note = {
  id: 7,
  owner: 'Юрій',
  text: 'Здати ЛР6',
  createdAt: new Date(2026, 11, 17, 9, 5).getTime(),
  updatedAt: new Date(2026, 11, 17, 9, 5).getTime(),
};

test('показує текст і дату нотатки', async () => {
  await render(<NoteItem note={note} isEditing={false} onEdit={jest.fn()} />);

  expect(screen.getByText('Здати ЛР6')).toBeOnTheScreen();
  expect(screen.getByText(/17\.12.*09:05/)).toBeOnTheScreen();
});

test('«Змінити» передає саму нотатку', async () => {
  const onEdit = jest.fn();
  await render(<NoteItem note={note} isEditing={false} onEdit={onEdit} />);

  await fireEvent.press(screen.getByText('Змінити'));

  expect(onEdit).toHaveBeenCalledWith(note);
});

describe('memo', () => {
  // Кожен рендер NoteItem форматує дату через toLocaleString, тому рахуємо його виклики
  let formatSpy: jest.SpyInstance;
  beforeEach(() => {
    formatSpy = jest.spyOn(Date.prototype, 'toLocaleString');
  });
  afterEach(() => formatSpy.mockRestore());

  test('нова копія тієї самої нотатки не викликає рендер', async () => {
    const onEdit = jest.fn();
    const { rerender } = await render(<NoteItem note={note} isEditing={false} onEdit={onEdit} />);
    expect(formatSpy).toHaveBeenCalledTimes(1);

    // Так приходять дані після кожного SELECT: той самий запис, але інший об'єкт
    await rerender(<NoteItem note={{ ...note }} isEditing={false} onEdit={onEdit} />);

    expect(formatSpy).toHaveBeenCalledTimes(1);
  });

  test('змінений текст рендериться наново', async () => {
    const onEdit = jest.fn();
    const { rerender } = await render(<NoteItem note={note} isEditing={false} onEdit={onEdit} />);

    await rerender(<NoteItem note={{ ...note, text: 'Здати ЛР6 і ЛР7' }} isEditing={false} onEdit={onEdit} />);

    expect(formatSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Здати ЛР6 і ЛР7')).toBeOnTheScreen();
  });
});
