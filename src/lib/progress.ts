"use client";

import { createClient } from "@/lib/supabase/client";
import type { ProgressItemType } from "@/lib/types";

/** Catat bahwa user membuka item (untuk "Continue Your Preparation"). */
export async function trackOpen(userId: string, type: ProgressItemType, id: string, title: string) {
  const supabase = createClient();
  await supabase
    .from("user_progress")
    .upsert({ user_id: userId, item_type: type, item_id: id, item_title: title, last_opened_at: new Date().toISOString() }, { onConflict: "user_id,item_type,item_id", ignoreDuplicates: false });
}

export async function setCompleted(userId: string, type: ProgressItemType, id: string, title: string, completed: boolean) {
  const supabase = createClient();
  const { error } = await supabase.from("user_progress").upsert(
    {
      user_id: userId,
      item_type: type,
      item_id: id,
      item_title: title,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      last_opened_at: new Date().toISOString(),
    },
    { onConflict: "user_id,item_type,item_id" },
  );
  return error;
}

export async function logActivity(userId: string, action: string, detail: Record<string, unknown> = {}) {
  await createClient().from("activity_logs").insert({ user_id: userId, action, detail });
}
