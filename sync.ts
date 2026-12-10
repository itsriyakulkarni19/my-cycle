import type { SQLiteDatabase } from "expo-sqlite";
import { supabase } from "@/lib/supabase";

type TableName = "periods" | "daily_logs" | "journal_entries";

export type SyncResult = {
  uploaded: number;
  downloaded: number;
  message: string;
};

type LocalRecord = {
  id: number;
  sync_id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  sync_status: string;
  [key: string]: any;
};

function mapToCloud(
  table: TableName,
  row: LocalRecord,
  userId: string
): Record<string, any> {
  const base = {
    id: row.sync_id,
    user_id: userId,
    created_at: row.created_at,
    updated_at: row.updated_at,
    deleted_at: row.deleted_at,
  };

  if (table === "periods") {
    return {
      ...base,
      start_date: row.start_date,
      end_date: row.end_date,
    };
  }

  if (table === "daily_logs") {
    return {
      ...base,
      log_date: row.log_date,
      mood: row.mood,
      energy: row.energy,
      sleep_hours: row.sleep_hours,
      symptoms: JSON.parse(row.symptoms || "[]"),
      note: row.note,
    };
  }

  return {
    ...base,
    entry_date: row.entry_date,
    title: row.title,
    body: row.body,
  };
}

function mapFromCloud(table: TableName, row: any): Record<string, any> {
  const base = {
    sync_id: row.id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    deleted_at: row.deleted_at,
    sync_status: "synced",
  };

  if (table === "periods") {
    return {
      ...base,
      start_date: row.start_date,
      end_date: row.end_date,
    };
  }

  if (table === "daily_logs") {
    return {
      ...base,
      log_date: row.log_date,
      mood: row.mood,
      energy: row.energy,
      sleep_hours: row.sleep_hours,
      symptoms: JSON.stringify(row.symptoms ?? []),
      note: row.note,
    };
  }

  return {
    ...base,
    entry_date: row.entry_date,
    title: row.title,
    body: row.body,
  };
}

const columns: Record<TableName, string[]> = {
  periods: [
    "start_date",
    "end_date",
    "created_at",
    "sync_id",
    "updated_at",
    "deleted_at",
    "sync_status",
  ],
  daily_logs: [
    "log_date",
    "mood",
    "energy",
    "sleep_hours",
    "symptoms",
    "note",
    "created_at",
    "sync_id",
    "updated_at",
    "deleted_at",
    "sync_status",
  ],
  journal_entries: [
    "entry_date",
    "title",
    "body",
    "created_at",
    "sync_id",
    "updated_at",
    "deleted_at",
    "sync_status",
  ],
};

async function syncTable(
  db: SQLiteDatabase,
  table: TableName,
  userId: string
) {
  let uploaded = 0;
  let downloaded = 0;

  const localRows = await db.getAllAsync<LocalRecord>(
    `SELECT * FROM ${table} ORDER BY id ASC`
  );

  const cloudResult = await supabase!.from(table)
    .select("*")
    .eq("user_id", userId);

  if (cloudResult.error) throw cloudResult.error;

  const cloudRows = cloudResult.data ?? [];
  const cloudById = new Map(
    cloudRows.map((row: any) => [row.id, row])
  );

  const localById = new Map(
    localRows.map((row) => [row.sync_id, row])
  );

  for (const local of localRows) {
    if (!local.sync_id) {
      throw new Error(
        `A local ${table} record is missing its sync ID.`
      );
    }

    const cloud: any = cloudById.get(local.sync_id);

    if (cloud && cloud.user_id !== userId) {
      throw new Error("Record ownership check failed.");
    }

    if (
      cloud &&
      new Date(cloud.updated_at).getTime() >
        new Date(local.updated_at).getTime()
    ) {
      continue;
    }

    const payload = mapToCloud(table, local, userId);

    const { error } = await supabase!.from(table)
      .upsert(payload as any, { onConflict: "id" });

    if (error) throw error;

    await db.runAsync(
      `UPDATE ${table}
       SET sync_status = 'synced'
       WHERE id = ?`,
      local.id
    );

    uploaded++;
  }

  for (const cloud of cloudRows as any[]) {
    const local = localById.get(cloud.id);

    if (local) {
      if (
        new Date(local.updated_at).getTime() >=
        new Date(cloud.updated_at).getTime()
      ) {
        continue;
      }

      const mapped = mapFromCloud(table, cloud);
      const keys = Object.keys(mapped).filter(
        (key) => key !== "sync_id"
      );

      const assignments = keys
        .map((key) => `${key} = ?`)
        .join(", ");

      await db.runAsync(
        `UPDATE ${table}
         SET ${assignments}
         WHERE id = ?`,
        ...keys.map((key) => mapped[key]),
        local.id
      );

      downloaded++;
      continue;
    }

    const mapped = mapFromCloud(table, cloud);
    const keys = Object.keys(mapped);
    const placeholders = keys.map(() => "?").join(", ");

    await db.runAsync(
      `INSERT INTO ${table}
       (${keys.join(", ")})
       VALUES (${placeholders})`,
      ...keys.map((key) => mapped[key])
    );

    downloaded++;
  }

  return { uploaded, downloaded };
}

export async function syncAllData(
  db: SQLiteDatabase
): Promise<SyncResult> {
  const {
    data: { session },
    error: sessionError,
  } = await supabase!.auth.getSession();

  if (sessionError) throw sessionError;

  if (!session) {
    throw new Error("Please sign in before syncing.");
  }

  let uploaded = 0;
  let downloaded = 0;

  for (const table of [
    "periods",
    "daily_logs",
    "journal_entries",
  ] as TableName[]) {
    const result = await syncTable(
      db,
      table,
      session.user.id
    );

    uploaded += result.uploaded;
    downloaded += result.downloaded;
  }

  return {
    uploaded,
    downloaded,
    message: "Sync completed successfully.",
  };
}




