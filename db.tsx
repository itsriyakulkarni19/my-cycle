import React, { createContext, useContext, useEffect, useState } from "react";
import * as SQLite from "expo-sqlite";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import type { DailyLog, JournalEntry, Period } from "@/types";

const DB_NAME = "my-cycle.db";
const KEY_NAME = "my_cycle_db_key";
type DBContextValue = { db: SQLite.SQLiteDatabase | null; ready: boolean; error: string | null };
const DBContext = createContext<DBContextValue>({ db: null, ready: false, error: null });

async function getOrCreateKey() {
  let key = await SecureStore.getItemAsync(KEY_NAME);
  if (!key) {
    key = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${Crypto.randomUUID()}-${Crypto.randomUUID()}-${Date.now()}`
    );
    await SecureStore.setItemAsync(KEY_NAME, key, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  return key;
}

async function initializeDatabase(db: SQLite.SQLiteDatabase) {
  const key = await getOrCreateKey();
  await db.execAsync(`PRAGMA key = '${key}';`);
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS periods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      start_date TEXT NOT NULL,
      end_date TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS daily_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      log_date TEXT NOT NULL UNIQUE,
      mood TEXT,
      energy INTEGER,
      sleep_hours REAL,
      symptoms TEXT NOT NULL DEFAULT '[]',
      note TEXT
    );
    CREATE TABLE IF NOT EXISTS journal_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_date TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DBContextValue>({ db: null, ready: false, error: null });
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(DB_NAME);
        await initializeDatabase(db);
        if (mounted) setState({ db, ready: true, error: null });
      } catch (e) {
        if (mounted) setState({
          db: null, ready: false,
          error: e instanceof Error ? e.message : "Could not open the private database.",
        });
      }
    })();
    return () => { mounted = false; };
  }, []);
  return <DBContext.Provider value={state}>{children}</DBContext.Provider>;
}

export function useDatabase() {
  return useContext(DBContext);
}

export async function getPeriods(db: SQLite.SQLiteDatabase): Promise<Period[]> {
  const rows = await db.getAllAsync<any>("SELECT id, start_date, end_date, created_at FROM periods ORDER BY start_date DESC");
  return rows.map((r) => ({ id: r.id, startDate: r.start_date, endDate: r.end_date, createdAt: r.created_at }));
}

export async function addPeriod(db: SQLite.SQLiteDatabase, startDate: string, endDate: string | null) {
  await db.runAsync("INSERT INTO periods (start_date, end_date) VALUES (?, ?)", startDate, endDate);
}

export async function updatePeriodEnd(db: SQLite.SQLiteDatabase, id: number, endDate: string | null) {
  await db.runAsync("UPDATE periods SET end_date = ? WHERE id = ?", endDate, id);
}

export async function deletePeriod(db: SQLite.SQLiteDatabase, id: number) {
  await db.runAsync("DELETE FROM periods WHERE id = ?", id);
}

export async function getDailyLogs(db: SQLite.SQLiteDatabase): Promise<DailyLog[]> {
  const rows = await db.getAllAsync<any>("SELECT * FROM daily_logs ORDER BY log_date DESC");
  return rows.map((r) => ({
    id: r.id, logDate: r.log_date, mood: r.mood, energy: r.energy,
    sleepHours: r.sleep_hours, symptoms: JSON.parse(r.symptoms || "[]"), note: r.note,
  }));
}

export async function saveDailyLog(db: SQLite.SQLiteDatabase, log: Omit<DailyLog, "id">) {
  await db.runAsync(
    `INSERT INTO daily_logs (log_date, mood, energy, sleep_hours, symptoms, note)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(log_date) DO UPDATE SET mood=excluded.mood, energy=excluded.energy,
     sleep_hours=excluded.sleep_hours, symptoms=excluded.symptoms, note=excluded.note`,
    log.logDate, log.mood, log.energy, log.sleepHours, JSON.stringify(log.symptoms), log.note
  );
}

export async function getJournalEntries(db: SQLite.SQLiteDatabase): Promise<JournalEntry[]> {
  const rows = await db.getAllAsync<any>("SELECT * FROM journal_entries ORDER BY entry_date DESC, id DESC");
  return rows.map((r) => ({
    id: r.id, entryDate: r.entry_date, title: r.title, body: r.body, createdAt: r.created_at,
  }));
}

export async function addJournalEntry(db: SQLite.SQLiteDatabase, entry: Omit<JournalEntry, "id" | "createdAt">) {
  await db.runAsync(
    "INSERT INTO journal_entries (entry_date, title, body) VALUES (?, ?, ?)",
    entry.entryDate, entry.title, entry.body
  );
}

export async function deleteJournalEntry(db: SQLite.SQLiteDatabase, id: number) {
  await db.runAsync("DELETE FROM journal_entries WHERE id = ?", id);
}

export async function deleteAllData(db: SQLite.SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM periods");
    await db.runAsync("DELETE FROM daily_logs");
    await db.runAsync("DELETE FROM journal_entries");
  });
}

export async function exportAllData(db: SQLite.SQLiteDatabase) {
  const [periods, logs, journal] = await Promise.all([
    getPeriods(db), getDailyLogs(db), getJournalEntries(db),
  ]);
  return { exportedAt: new Date().toISOString(), app: "My Cycle", periods, logs, journal };
}
