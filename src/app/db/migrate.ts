import type { SQLiteDatabase } from 'expo-sqlite';

import { NOTES_SCHEMA } from '@/entities/note';

const DATABASE_VERSION = 1;

// Версію схеми зберігаємо в PRAGMA user_version, щоб міграції виконувались один раз
export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) return;

  if (currentVersion === 0) {
    await db.execAsync(`PRAGMA journal_mode = 'wal'; ${NOTES_SCHEMA}`);
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  console.log(`[db] схему оновлено до версії ${DATABASE_VERSION}`);
}
