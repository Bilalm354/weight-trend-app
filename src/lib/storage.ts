import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import type { Source, WeightRow } from './records';
import { parseSettings, type Settings } from './settings';

let database: SQLiteDatabase | undefined;

/** Opened on first use, because the widget can run without the app being open. */
function db(): SQLiteDatabase {
  if (!database) {
    database = openDatabaseSync('weight-trend.db');
    database.execSync(`
      CREATE TABLE IF NOT EXISTS weights (
        date TEXT PRIMARY KEY NOT NULL,
        kg REAL NOT NULL,
        source TEXT NOT NULL,
        hidden INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);
    `);
  }
  return database;
}

export function loadRows(): WeightRow[] {
  return db()
    .getAllSync<{ date: string; kg: number; source: Source; hidden: number }>(
      'SELECT date, kg, source, hidden FROM weights ORDER BY date',
    )
    .map((row) => ({ ...row, hidden: row.hidden === 1 }));
}

export function saveRows(rows: WeightRow[]): void {
  db().withTransactionSync(() => {
    for (const row of rows) {
      db().runSync(
        'INSERT OR REPLACE INTO weights (date, kg, source, hidden) VALUES (?, ?, ?, ?)',
        row.date,
        row.kg,
        row.source,
        row.hidden ? 1 : 0,
      );
    }
  });
}

export function loadSettings(): Settings {
  const row = db().getFirstSync<{ json: string }>('SELECT json FROM settings WHERE id = 1');
  return parseSettings(row?.json ?? null);
}

export function saveSettings(settings: Settings): void {
  db().runSync('INSERT OR REPLACE INTO settings (id, json) VALUES (1, ?)', JSON.stringify(settings));
}
