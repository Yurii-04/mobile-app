import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { radius, spacing, typography } from '@/shared/config';
import { makeStyles } from '@/shared/lib/theme';

import type { Note } from '../model/types';

type NoteItemProps = {
  note: Note;
  isEditing: boolean;
  onEdit: (note: Note) => void;
};

const formatDate = (timestamp: number) =>
  new Date(timestamp).toLocaleString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

function NoteItemView({ note, isEditing, onEdit }: NoteItemProps) {
  const styles = useStyles();

  return (
    <View style={[styles.item, isEditing && styles.editing]}>
      <Text style={styles.text}>{note.text}</Text>
      <View style={styles.footer}>
        <Text style={styles.date}>{formatDate(note.updatedAt)}</Text>
        <Pressable onPress={() => onEdit(note)} hitSlop={8}>
          <Text style={styles.edit}>Змінити</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Після кожного запиту до SQLite нотатки приходять новими об'єктами, навіть якщо дані ті самі.
// Тому порівнюємо поля, а не посилання: рядок перемальовується тільки коли нотатка справді змінилась.
const areEqual = (prev: NoteItemProps, next: NoteItemProps) =>
  prev.note.id === next.note.id &&
  prev.note.text === next.note.text &&
  prev.note.updatedAt === next.note.updatedAt &&
  prev.isEditing === next.isEditing &&
  prev.onEdit === next.onEdit;

export const NoteItem = memo(NoteItemView, areEqual);

const useStyles = makeStyles((colors) => ({
  item: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  editing: {
    borderColor: colors.primary,
  },
  text: {
    ...typography.body,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  date: {
    ...typography.label,
    fontWeight: '400',
    color: colors.textMuted,
  },
  edit: {
    ...typography.label,
    color: colors.accent,
  },
}));
