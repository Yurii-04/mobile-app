import { memo } from 'react';
import Animated, { FadeInUp, FadeOutLeft } from 'react-native-reanimated';

import { NoteItem, type Note } from '@/entities/note';
import { SwipeToDelete } from '@/shared/ui';

// Анімації створюємо один раз, а не на кожен рендер рядка
const entering = FadeInUp.duration(250);
const exiting = FadeOutLeft.duration(250);

type NoteRowProps = {
  note: Note;
  isEditing: boolean;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
};

function NoteRowView({ note, isEditing, onEdit, onDelete }: NoteRowProps) {
  return (
    // Нова нотатка з'являється зверху, видалена відлітає вліво
    <Animated.View entering={entering} exiting={exiting}>
      <SwipeToDelete label={note.text} onDelete={() => onDelete(note)}>
        <NoteItem note={note} isEditing={isEditing} onEdit={onEdit} />
      </SwipeToDelete>
    </Animated.View>
  );
}

// Після запиту до SQLite всі нотатки приходять новими об'єктами. Порівнюємо поля,
// щоб при додаванні однієї нотатки решта рядків (разом зі Swipeable) не рендерились наново.
export const NoteRow = memo(
  NoteRowView,
  (prev, next) =>
    prev.note.id === next.note.id &&
    prev.note.text === next.note.text &&
    prev.note.updatedAt === next.note.updatedAt &&
    prev.isEditing === next.isEditing &&
    prev.onEdit === next.onEdit &&
    prev.onDelete === next.onDelete,
);
