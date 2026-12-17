import type { SQLiteDatabase } from 'expo-sqlite';

import type { Note } from '../model/types';

export const NOTES_SCHEMA = `
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`;

type NoteRow = {
  id: number;
  owner: string;
  text: string;
  created_at: number;
  updated_at: number;
};

const toNote = (row: NoteRow): Note => ({
  id: row.id,
  owner: row.owner,
  text: row.text,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// Create
export async function createNote(db: SQLiteDatabase, owner: string, text: string): Promise<number> {
  const now = Date.now();
  const result = await db.runAsync(
    'INSERT INTO notes (owner, text, created_at, updated_at) VALUES (?, ?, ?, ?)',
    owner,
    text,
    now,
    now,
  );
  return result.lastInsertRowId;
}

// Read
export async function getNotesByOwner(db: SQLiteDatabase, owner: string): Promise<Note[]> {
  const rows = await db.getAllAsync<NoteRow>(
    'SELECT * FROM notes WHERE owner = ? ORDER BY updated_at DESC',
    owner,
  );
  return rows.map(toNote);
}

// Update
export async function updateNote(db: SQLiteDatabase, id: number, text: string): Promise<void> {
  await db.runAsync('UPDATE notes SET text = ?, updated_at = ? WHERE id = ?', text, Date.now(), id);
}

// Delete
export async function deleteNote(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}
