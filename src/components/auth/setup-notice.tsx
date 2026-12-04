import { isSupabaseConfigured } from "@/lib/supabase/env";

export function SetupNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <p className="font-semibold">Supabase belum dikonfigurasi</p>
      <p className="mt-1">
        Isi <code className="rounded bg-white px-1">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
        <code className="rounded bg-white px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> di file <code className="rounded bg-white px-1">.env.local</code>, lalu jalankan ulang server.
      </p>
    </div>
  );
}
