import { useCallback, useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { createNote, deleteNote, getNotesByOwner, updateNote } from '../api/noteRepository';
import type { Note } from './types';

export function useNotes(owner: string) {
  const db = useSQLiteContext();
  const [notes, setNotes] = useState<Note[]>([]);

  const refresh = useCallback(async () => {
    const rows = await getNotesByOwner(db, owner);
    console.log(`[db] SELECT: ${rows.length} нотаток для ${owner}`);
    setNotes(rows);
  }, [db, owner]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const add = useCallback(
    async (text: string) => {
      const id = await createNote(db, owner, text);
      console.log(`[db] INSERT: нотатка id=${id}`);
      await refresh();
    },
    [db, owner, refresh],
  );

  const update = useCallback(
    async (id: number, text: string) => {
      await updateNote(db, id, text);
      console.log(`[db] UPDATE: нотатка id=${id}`);
      await refresh();
    },
    [db, refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteNote(db, id);
      console.log(`[db] DELETE: нотатка id=${id}`);
      await refresh();
    },
    [db, refresh],
  );

  return { notes, add, update, remove };
}
