"use client";

import { Briefcase, CalendarClock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AccessBanner } from "@/components/dashboard/access-gate";
import { useMember } from "@/components/dashboard/member-context";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Spinner, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { JOB_SOURCES, JOB_STATUSES } from "@/lib/constants";
import { logActivity } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import type { JobApplication, JobStatus } from "@/lib/types";
import { formatDate, toLocalInput } from "@/lib/utils";

type FormState = {
  company_name: string;
  position: string;
  applied_date: string;
  source: string;
  status: JobStatus;
  interview_at: string;
  notes: string;
};

const EMPTY: FormState = { company_name: "", position: "", applied_date: new Date().toISOString().slice(0, 10), source: "", status: "applied", interview_at: "", notes: "" };

export default function TrackerPage() {
  const { user, hasAccess } = useMember();
  const toast = useToast();
  const [apps, setApps] = useState<JobApplication[] | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | JobStatus>("all");
  const [modal, setModal] = useState<{ open: boolean; editing: JobApplication | null }>({ open: false, editing: null });
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await createClient().from("job_applications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (error) toast.error("Gagal memuat data: " + error.message);
    setApps((data ?? []) as JobApplication[]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (apps ?? []).filter((a) => (status === "all" || a.status === status) && (!q || a.company_name.toLowerCase().includes(q) || a.position.toLowerCase().includes(q) || a.source?.toLowerCase().includes(q)));
  }, [apps, query, status]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    (apps ?? []).forEach((a) => (c[a.status] = (c[a.status] ?? 0) + 1));
    return c;
  }, [apps]);

  function openNew() {
    if (!hasAccess) return toast.info("Job Tracker bisa dipakai setelah aksesmu aktif ya.");
    setForm(EMPTY);
    setErrors({});
    setModal({ open: true, editing: null });
  }

  function openEdit(a: JobApplication) {
    setForm({
      company_name: a.company_name,
      position: a.position,
      applied_date: a.applied_date ?? "",
      source: a.source ?? "",
      status: a.status,
      interview_at: toLocalInput(a.interview_at),
      notes: a.notes ?? "",
    });
    setErrors({});
    setModal({ open: true, editing: a });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.company_name.trim()) next.company_name = "Nama perusahaannya diisi dulu ya.";
    if (!form.position.trim()) next.position = "Posisinya diisi dulu ya.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    const payload = {
      company_name: form.company_name.trim(),
      position: form.position.trim(),
      applied_date: form.applied_date || null,
      source: form.source || null,
      status: form.status,
      interview_at: form.interview_at ? new Date(form.interview_at).toISOString() : null,
      notes: form.notes.trim() || null,
    };
    const supabase = createClient();
    const { error } = modal.editing
      ? await supabase.from("job_applications").update(payload).eq("id", modal.editing.id)
      : await supabase.from("job_applications").insert({ ...payload, user_id: user.id });
    setSaving(false);
    if (error) return toast.error("Gagal menyimpan: " + error.message);
    toast.success(modal.editing ? "Sip, data lamaran udah diupdate." : "Sip, lamaran udah dicatat. Semoga lolos!");
    logActivity(user.id, modal.editing ? "job_update" : "job_add", { title: `${payload.position} di ${payload.company_name}` });
    setModal({ open: false, editing: null });
    load();
  }

  async function onDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    const { error } = await createClient().from("job_applications").delete().eq("id", confirmDelete.id);
    setDeleting(false);
    if (error) return toast.error("Gagal menghapus: " + error.message);
    toast.success("Lamaran udah dihapus.");
    logActivity(user.id, "job_delete", { title: `${confirmDelete.position} di ${confirmDelete.company_name}` });
    setConfirmDelete(null);
    load();
  }

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const total = apps?.length ?? 0;
  const responseRate = total ? Math.round((((counts.interview ?? 0) + (counts.accepted ?? 0)) / total) * 100) : 0;

  return (
    <div className="animate-fade-up">
      <AccessBanner />
      <PageHeader
        title="Job Application Tracker"
        description="Semua lamaran kerjamu, kecatat rapi di satu tempat."
        action={
          <Button onClick={openNew}>
            <Plus className="h-4 w-4" /> Tambah Lamaran
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        <Card className="col-span-2 p-4 sm:col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-500">Total</p>
          <p className="text-2xl font-extrabold text-navy-dark">{total}</p>
        </Card>
        {JOB_STATUSES.map((s) => (
          <button key={s.value} onClick={() => setStatus(status === s.value ? "all" : s.value)} className={`rounded-2xl border bg-white p-4 text-left shadow-soft transition ${status === s.value ? "border-navy ring-2 ring-navy/10" : "border-navy-100/70 hover:border-navy-100"}`}>
            <p className="truncate text-xs text-slate-500">{s.label}</p>
            <p className="text-2xl font-extrabold text-navy-dark">{counts[s.value] ?? 0}</p>
          </button>
        ))}
        <Card className="col-span-2 p-4 sm:col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-500">Response rate</p>
          <p className="text-2xl font-extrabold text-navy">{responseRate}%</p>
        </Card>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Cari perusahaan, posisi, atau sumber..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-52">
          <option value="all">Semua status</option>
          {JOB_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </div>

      {!apps ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title={total === 0 ? "Belum ada lamaran" : "Nggak ada yang cocok"}
          description={total === 0 ? "Catat lamaran pertamamu di sini biar gampang dipantau." : "Coba ganti kata kunci atau filter statusnya."}
          action={total === 0 ? <Button onClick={openNew}><Plus className="h-4 w-4" /> Tambah Lamaran</Button> : undefined}
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-light text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Perusahaan & Posisi</th>
                  <th className="px-4 py-3 font-semibold">Tgl Apply</th>
                  <th className="px-4 py-3 font-semibold">Sumber</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Interview</th>
                  <th className="px-4 py-3 font-semibold">Catatan</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100/60">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-light/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-dark">{a.company_name}</p>
                      <p className="text-xs text-slate-500">{a.position}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(a.applied_date)}</td>
                    <td className="px-4 py-3 text-slate-600">{a.source ?? "-"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.interview_at ? formatDate(a.interview_at, true) : "-"}</td>
                    <td className="max-w-48 truncate px-4 py-3 text-slate-500" title={a.notes ?? ""}>
                      {a.notes ?? "-"}
                    </td>
                    <td className="px-4 py-3">
                      <RowActions onEdit={() => openEdit(a)} onDelete={() => setConfirmDelete(a)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {filtered.map((a) => (
              <li key={a.id} className="rounded-2xl border border-navy-100/70 bg-white p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy-dark">{a.company_name}</p>
                    <p className="text-sm text-slate-500">{a.position}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
                  <span>Apply: {formatDate(a.applied_date)}</span>
                  <span>Sumber: {a.source ?? "-"}</span>
                  {a.interview_at && (
                    <span className="col-span-2 inline-flex items-center gap-1 font-semibold text-navy">
                      <CalendarClock className="h-3.5 w-3.5" /> {formatDate(a.interview_at, true)}
                    </span>
                  )}
                </div>
                {a.notes && <p className="mt-2 text-sm text-slate-600">{a.notes}</p>}
                <div className="mt-3 flex justify-end">
                  <RowActions onEdit={() => openEdit(a)} onDelete={() => setConfirmDelete(a)} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? "Edit Lamaran" : "Tambah Lamaran"} wide>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field label="Nama Perusahaan *" error={errors.company_name}>
            <Input value={form.company_name} onChange={set("company_name")} placeholder="PT Contoh Indonesia" invalid={!!errors.company_name} />
          </Field>
          <Field label="Posisi yang Dilamar *" error={errors.position}>
            <Input value={form.position} onChange={set("position")} placeholder="Admin Finance" invalid={!!errors.position} />
          </Field>
          <Field label="Tanggal Apply">
            <Input type="date" value={form.applied_date} onChange={set("applied_date")} />
          </Field>
          <Field label="Sumber Lowongan">
            <Select value={form.source} onChange={set("source")}>
              <option value="">Pilih sumber</option>
              {JOB_SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status Lamaran">
            <Select value={form.status} onChange={set("status")}>
              {JOB_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Jadwal Interview" hint="Otomatis muncul di dashboard.">
            <Input type="datetime-local" value={form.interview_at} onChange={set("interview_at")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Catatan">
              <Textarea value={form.notes} onChange={set("notes")} placeholder="Misalnya kontak HR, link lowongan, atau catatan habis interview..." />
            </Field>
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setModal({ open: false, editing: null })}>
              Batal
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Hapus lamaran?">
        <p className="text-sm text-slate-600">
          Data lamaran <b>{confirmDelete?.position}</b> di <b>{confirmDelete?.company_name}</b> bakal dihapus permanen dan nggak bisa dibalikin.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmDelete(null)}>
            Batal
          </Button>
          <Button variant="danger" onClick={onDelete} loading={deleting}>
            Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function StatusBadge({ status }: { status: JobStatus }) {
  const s = JOB_STATUSES.find((x) => x.value === status)!;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex justify-end gap-1">
      <button onClick={onEdit} className="rounded-lg p-2 text-slate-500 hover:bg-light hover:text-navy" aria-label="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button onClick={onDelete} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Hapus">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
