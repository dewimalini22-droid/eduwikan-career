"use client";

import { Ban, CheckCircle2, Pencil, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { isAccessActive, useMember } from "@/components/dashboard/member-context";
import { PRODUCT_META, PRODUCT_ORDER } from "@/lib/constants";
import { Badge, Button, Field, Input, Modal, PageHeader, Select, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import type { AccessStatus, Profile, ProductAccess, ProductSlug, Role } from "@/lib/types";
import { EMAIL_RE, timeAgo } from "@/lib/utils";

type Row = Profile & { role: Role; access: ProductAccess[] };

function owns(r: Row, p: ProductSlug) {
  return isAccessActive(r.access.find((a) => a.product === p));
}

export default function AdminUsersPage() {
  const { user: me } = useMember();
  const toast = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "noaccess" | "disabled" | "admin" | ProductSlug>("all");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const [p, r, m] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
      supabase.from("product_access").select("*"),
    ]);
    if (p.error) toast.error(p.error.message);
    const roles = new Map((r.data ?? []).map((x) => [x.user_id, x.role as Role]));
    const acc = (m.data ?? []) as ProductAccess[];
    setRows(((p.data ?? []) as Profile[]).map((x) => ({ ...x, role: roles.get(x.id) ?? "member", access: acc.filter((a) => a.user_id === x.id) })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (rows ?? []).filter((r) => {
      if (q && !r.full_name.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) return false;
      if (filter === "active") return PRODUCT_ORDER.some((p) => owns(r, p)) && r.is_active;
      if (filter === "noaccess") return !PRODUCT_ORDER.some((p) => owns(r, p)) && r.role !== "admin";
      if (filter === "excel" || filter === "accounting" || filter === "career") return owns(r, filter);
      if (filter === "disabled") return !r.is_active;
      if (filter === "admin") return r.role === "admin";
      return true;
    });
  }, [rows, query, filter]);

  async function toggleActive(r: Row) {
    setBusy(r.id);
    const res = await fetch(`/api/admin/users/${r.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_active: !r.is_active }) });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return toast.error(json.error ?? "Gagal mengubah status akun.");
    toast.success(r.is_active ? "Akun dinonaktifkan." : "Akun diaktifkan kembali.");
    load();
  }

  async function onDelete() {
    if (!deleting) return;
    setBusy(deleting.id);
    const res = await fetch(`/api/admin/users/${deleting.id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return toast.error(json.error ?? "Gagal menghapus pengguna.");
    toast.success("Pengguna dihapus.");
    setDeleting(null);
    load();
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Kelola Pengguna"
        description="Tambah, edit, nonaktifkan pengguna, dan buka akses produk secara manual."
        action={
          <Button onClick={() => setAdding(true)}>
            <UserPlus className="h-4 w-4" /> Tambah Pengguna
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Cari nama atau email..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
        </div>
        <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="sm:w-56">
          <option value="all">Semua pengguna</option>
          <option value="active">Punya minimal 1 produk</option>
          <option value="noaccess">Belum punya produk</option>
          <option value="excel">Punya Excel</option>
          <option value="accounting">Punya Accounting</option>
          <option value="career">Punya Career</option>
          <option value="disabled">Akun nonaktif</option>
          <option value="admin">Admin</option>
        </Select>
      </div>

      {!rows ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-light text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Terakhir aktif</th>
                <th className="px-4 py-3">Akun</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100/60">
              {filtered.map((r) => {
                return (
                  <tr key={r.id} className="hover:bg-light/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-dark">
                        {r.full_name || "-"} {r.id === me.id && <span className="text-xs font-normal text-slate-400">(kamu)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{r.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={r.role === "admin" ? "purple" : "navy"}>{r.role === "admin" ? "Admin" : "Member"}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {PRODUCT_ORDER.map((p) => (
                          <span
                            key={p}
                            title={owns(r, p) ? `Punya ${PRODUCT_META[p].short}` : `Belum punya ${PRODUCT_META[p].short}`}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${owns(r, p) ? "bg-emerald-50 text-emerald-700" : "bg-light text-slate-400 line-through"}`}
                          >
                            {PRODUCT_META[p].short}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{timeAgo(r.last_seen_at)}</td>
                    <td className="px-4 py-3">{r.is_active ? <Badge tone="green">Aktif</Badge> : <Badge tone="red">Nonaktif</Badge>}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <IconBtn label="Edit" onClick={() => setEditing(r)}>
                          <Pencil className="h-4 w-4" />
                        </IconBtn>
                        {r.id !== me.id && (
                          <>
                            <IconBtn label={r.is_active ? "Nonaktifkan akun" : "Aktifkan akun"} onClick={() => toggleActive(r)}>
                              {r.is_active ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                            </IconBtn>
                            <IconBtn label="Hapus" danger onClick={() => setDeleting(r)}>
                              <Trash2 className="h-4 w-4" />
                            </IconBtn>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada pengguna yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AddUserModal open={adding} onClose={() => setAdding(false)} onSaved={load} />
      {editing && <EditUserModal row={editing} isSelf={editing.id === me.id} adminId={me.id} onClose={() => setEditing(null)} onSaved={load} />}
      <Modal open={!!deleting} onClose={() => setDeleting(null)} title="Hapus pengguna?">
        <p className="text-sm text-slate-600">
          Akun <b>{deleting?.email}</b> beserta seluruh datanya (lamaran, progress) akan dihapus permanen. Jika hanya ingin memblokir sementara, gunakan tombol nonaktifkan.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Batal
          </Button>
          <Button variant="danger" onClick={onDelete} loading={busy === deleting?.id}>
            Hapus Permanen
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function IconBtn({ children, label, onClick, danger }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className={`rounded-lg p-2 text-slate-500 ${danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-light hover:text-navy"}`}>
      {children}
    </button>
  );
}

function AddUserModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ full_name: "", email: "", password: "", role: "member", products: [] as ProductSlug[], expires_at: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (f.full_name.trim().length < 3) return setError("Nama minimal 3 karakter.");
    if (!EMAIL_RE.test(f.email)) return setError("Email tidak valid.");
    if (f.password.length < 8) return setError("Password minimal 8 karakter.");
    setError("");
    setSaving(true);
    const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(json.error ?? "Gagal menambah pengguna.");
    toast.success("Pengguna berhasil ditambahkan.");
    setF({ full_name: "", email: "", password: "", role: "member", products: [], expires_at: "" });
    onClose();
    onSaved();
  }

  return (
    <Modal open={open} onClose={onClose} title="Tambah Pengguna">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <Field label="Nama Lengkap">
          <Input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
        </Field>
        <Field label="Email">
          <Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </Field>
        <Field label="Password sementara" hint="Bagikan ke pengguna, minta ganti di menu My Account.">
          <Input value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Role">
            <Select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
          <Field label="Akses berlaku s/d" hint="Kosongkan = selamanya">
            <Input type="date" value={f.expires_at} onChange={(e) => setF({ ...f, expires_at: e.target.value })} disabled={!f.products.length} />
          </Field>
        </div>
        <div>
          <p className="text-sm font-semibold text-navy-dark">Langsung buka produk</p>
          <div className="mt-2 flex flex-wrap gap-4">
            {PRODUCT_ORDER.map((p) => (
              <label key={p} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={f.products.includes(p)}
                  onChange={(e) => setF({ ...f, products: e.target.checked ? [...f.products, p] : f.products.filter((x) => x !== p) })}
                  className="h-4 w-4 accent-navy"
                />
                {PRODUCT_META[p].emoji} {PRODUCT_META[p].short}
              </label>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="navy" loading={saving}>
            <Plus className="h-4 w-4" /> Tambah
          </Button>
        </div>
      </form>
    </Modal>
  );
}

type AccessForm = { on: boolean; status: AccessStatus; expires_at: string; note: string };

function EditUserModal({ row, isSelf, adminId, onClose, onSaved }: { row: Row; isSelf: boolean; adminId: string; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ full_name: row.full_name, role: row.role });
  const [acc, setAcc] = useState<Record<ProductSlug, AccessForm>>(() => {
    const init = {} as Record<ProductSlug, AccessForm>;
    PRODUCT_ORDER.forEach((p) => {
      const a = row.access.find((x) => x.product === p);
      init[p] = { on: !!a, status: a?.status ?? "active", expires_at: a?.expires_at?.slice(0, 10) ?? "", note: a?.note ?? "" };
    });
    return init;
  });
  const [saving, setSaving] = useState(false);

  function setP(p: ProductSlug, patch: Partial<AccessForm>) {
    setAcc((s) => ({ ...s, [p]: { ...s[p], ...patch } }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const changes: string[] = [];
    const ops: PromiseLike<{ error: { message: string } | null }>[] = [
      supabase.from("profiles").update({ full_name: f.full_name.trim() }).eq("id", row.id),
      isSelf ? Promise.resolve({ error: null }) : supabase.from("user_roles").upsert({ user_id: row.id, role: f.role }),
    ];
    PRODUCT_ORDER.forEach((p) => {
      const cur = row.access.find((x) => x.product === p);
      const v = acc[p];
      if (v.on) {
        const wasActive = cur?.status === "active";
        ops.push(
          supabase.from("product_access").upsert({
            user_id: row.id,
            product: p,
            status: v.status,
            expires_at: v.expires_at ? new Date(v.expires_at + "T23:59:59").toISOString() : null,
            note: v.note.trim() || null,
            ...(cur ? {} : { source: "admin" }),
            ...(!wasActive && v.status === "active" ? { activated_at: new Date().toISOString(), activated_by: adminId } : {}),
          }),
        );
        changes.push(`${p}:${v.status}`);
      } else if (cur) {
        ops.push(supabase.from("product_access").delete().eq("user_id", row.id).eq("product", p));
        changes.push(`${p}:dicabut`);
      }
    });
    const results = await Promise.all(ops);
    setSaving(false);
    const err = results.find((r) => r.error)?.error;
    if (err) return toast.error("Gagal menyimpan: " + err.message);
    await supabase.from("activity_logs").insert({ user_id: adminId, action: "admin_membership", detail: { title: `Update ${row.email} (${changes.join(", ") || "profil"})` } });
    toast.success("Data pengguna diperbarui.");
    onClose();
    onSaved();
  }

  return (
    <Modal open onClose={onClose} title={`Edit ${row.email}`} wide>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Lengkap">
            <Input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
          </Field>
          <Field label="Role" hint={isSelf ? "Kamu tidak bisa mengubah role sendiri." : undefined}>
            <Select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })} disabled={isSelf}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
        </div>

        <div>
          <p className="text-sm font-semibold text-navy-dark">Akses Produk</p>
          <p className="text-xs text-slate-500">Centang buat buka produk manual (misalnya bayar transfer). Hapus centang buat cabut akses.</p>
          <div className="mt-3 space-y-3">
            {PRODUCT_ORDER.map((p) => {
              const v = acc[p];
              const cur = row.access.find((x) => x.product === p);
              return (
                <div key={p} className={`rounded-xl border p-4 ${v.on ? "border-navy/30 bg-light/60" : "border-navy-100/70"}`}>
                  <label className="flex items-center gap-2 text-sm font-semibold text-navy-dark">
                    <input type="checkbox" checked={v.on} onChange={(e) => setP(p, { on: e.target.checked })} className="h-4 w-4 accent-navy" />
                    {PRODUCT_META[p].emoji} {PRODUCT_META[p].short}
                    {cur && <span className="text-xs font-normal text-slate-500">· {cur.source === "payment" ? "dari pembayaran" : "dibuka admin"}</span>}
                  </label>
                  {v.on && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <Field label="Status">
                        <Select value={v.status} onChange={(e) => setP(p, { status: e.target.value as AccessStatus })}>
                          <option value="active">Aktif</option>
                          <option value="expired">Kedaluwarsa</option>
                          <option value="suspended">Ditangguhkan</option>
                        </Select>
                      </Field>
                      <Field label="Berlaku s/d" hint="Kosong = selamanya">
                        <Input type="date" value={v.expires_at} onChange={(e) => setP(p, { expires_at: e.target.value })} />
                      </Field>
                      <Field label="Catatan">
                        <Input value={v.note} onChange={(e) => setP(p, { note: e.target.value })} placeholder="mis. transfer BCA 4/12" />
                      </Field>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="navy" loading={saving}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
