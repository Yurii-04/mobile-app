import { useCallback, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { useNotes, type Note } from '@/entities/note';
import { useUserStore } from '@/entities/user';
import { spacing, typography } from '@/shared/config';
import { useScreenFocusLog } from '@/shared/lib/lifecycle';
import { makeStyles } from '@/shared/lib/theme';
import { PrimaryButton, Screen, TextField } from '@/shared/ui';

import { NoteRow } from './NoteRow';

const keyExtractor = (note: Note) => String(note.id);
const layoutTransition = LinearTransition.duration(250);

export function NotesScreen() {
  const styles = useStyles();
  const owner = useUserStore((state) => state.currentUser) ?? '';
  const { notes, add, update, remove } = useNotes(owner);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  useScreenFocusLog('Notes');

  const trimmed = text.trim();

  // Обробники, які йдуть у рядки списку, не залежать від text.
  // Тому набір тексту в полі більше не перемальовує всі нотатки (знайдено в React DevTools Profiler).
  const resetForm = useCallback(() => {
    setText('');
    setEditingId(null);
    Keyboard.dismiss();
  }, []);

  const handleSubmit = async () => {
    if (!trimmed) return;
    if (editingId == null) {
      await add(trimmed);
    } else {
      await update(editingId, trimmed);
    }
    resetForm();
  };

  const handleEdit = useCallback((note: Note) => {
    setEditingId(note.id);
    setText(note.text);
  }, []);

  const handleDelete = useCallback(
    async (note: Note) => {
      if (note.id === editingId) resetForm();
      await remove(note.id);
    },
    [editingId, remove, resetForm],
  );

  const renderItem = useCallback(
    ({ item }: { item: Note }) => (
      <NoteRow note={item} isEditing={item.id === editingId} onEdit={handleEdit} onDelete={handleDelete} />
    ),
    [editingId, handleDelete, handleEdit],
  );

  return (
    <Screen centered={false}>
      <TextField
        placeholder="Текст нотатки"
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
      />
      <View style={styles.formActions}>
        <View style={styles.flex}>
          <PrimaryButton
            title={editingId == null ? 'Додати' : 'Зберегти'}
            onPress={handleSubmit}
            disabled={!trimmed}
          />
        </View>
        {editingId != null && (
          <View style={styles.flex}>
            <PrimaryButton title="Скасувати" variant="secondary" onPress={resetForm} />
          </View>
        )}
      </View>

      {notes.length > 0 && <Text style={styles.hint}>Потягніть нотатку вліво, щоб видалити</Text>}

      {/* Animated.FlatList з Reanimated: інші рядки плавно з'їжджають на місце видаленого */}
      <Animated.FlatList
        style={styles.list}
        data={notes}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        // Без strictMode FlatList на кожен рендер екрана загортає renderItem у нову функцію,
        // і всі рядки рендеряться наново, навіть коли renderItem той самий
        strictMode
        itemLayoutAnimation={layoutTransition}
        ListEmptyComponent={<Text style={styles.empty}>Нотаток поки немає</Text>}
        keyboardShouldPersistTaps="handled"
      />
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  formActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  hint: {
    ...typography.label,
    fontWeight: '400',
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
  list: {
    marginTop: spacing.sm,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
}));
