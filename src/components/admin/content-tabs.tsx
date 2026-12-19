"use client";

import { Download, Eye, EyeOff, FileUp, ImageUp, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Badge, Button, Field, Input, Modal, Select, Spinner, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { FILE_TYPE_LABEL, LANGUAGE_LABEL, PRODUCT_META, PRODUCT_ORDER, QUESTION_CATEGORIES } from "@/lib/constants";
import { isVideoFile } from "@/lib/sections";
import { createClient } from "@/lib/supabase/client";
import type { CareerDocument, Category, FileType, InterviewQuestion, LearningMaterial, ProductSlug, QuestionCategory } from "@/lib/types";

const BUCKET = "materials";
const MAX_FILE = 50 * 1024 * 1024;

function safeName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
}

function useCategories() {
  const [cats, setCats] = useState<Category[]>([]);
  const load = useCallback(() => {
    createClient()
      .from("material_categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => setCats((data ?? []) as Category[]));
  }, []);
  useEffect(load, [load]);
  return { cats, reload: load };
}

function Toolbar({ query, setQuery, onAdd, addLabel, children }: { query: string; setQuery: (v: string) => void; onAdd: () => void; addLabel: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input placeholder="Cari..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
      </div>
      {children}
      <Button onClick={onAdd}>
        <Plus className="h-4 w-4" /> {addLabel}
      </Button>
    </div>
  );
}

function ConfirmDelete({ label, onCancel, onConfirm, busy }: { label: string | null; onCancel: () => void; onConfirm: () => void; busy: boolean }) {
  return (
    <Modal open={!!label} onClose={onCancel} title="Hapus item?">
      <p className="text-sm text-slate-600">
        <b>{label}</b> akan dihapus permanen.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={busy}>
          Hapus
        </Button>
      </div>
    </Modal>
  );
}

function RowBtns({ onEdit, onDelete, extra }: { onEdit: () => void; onDelete: () => void; extra?: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      {extra}
      <button onClick={onEdit} className="rounded-lg p-2 text-slate-500 hover:bg-light hover:text-navy" aria-label="Edit">
        <Pencil className="h-4 w-4" />
      </button>
      <button onClick={onDelete} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Hapus">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

/* ========================= DOKUMEN ========================= */
type DocForm = { title: string; description: string; category_id: string; file_type: FileType; language: string; external_url: string; is_published: boolean; sort_order: number };

export function DocumentsTab() {
  const toast = useToast();
  const { cats } = useCategories();
  const [docs, setDocs] = useState<CareerDocument[] | null>(null);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [editing, setEditing] = useState<CareerDocument | "new" | null>(null);
  const [form, setForm] = useState<DocForm | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<CareerDocument | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await createClient().from("career_documents").select("*").order("sort_order");
    if (error) toast.error(error.message);
    setDocs((data ?? []) as CareerDocument[]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(), [load]);

  const docCats = cats.filter((c) => c.kind === "document");
  const catName = (id: string | null) => {
    const c = cats.find((x) => x.id === id);
    return c ? `${PRODUCT_META[c.product]?.short ?? c.product} · ${c.name}` : "Tanpa kategori";
  };
  const filtered = useMemo(
    () => (docs ?? []).filter((d) => (catFilter === "all" || d.category_id === catFilter) && d.title.toLowerCase().includes(query.toLowerCase())),
    [docs, query, catFilter],
  );

  function open(d: CareerDocument | "new") {
    setEditing(d);
    setFile(null);
    setPreview(null);
    setRemoveFile(false);
    setForm(
      d === "new"
        ? { title: "", description: "", category_id: docCats[0]?.id ?? "", file_type: "docx", language: "id", external_url: "", is_published: true, sort_order: (docs?.length ?? 0) + 1 }
        : { title: d.title, description: d.description ?? "", category_id: d.category_id ?? "", file_type: d.file_type, language: d.language ?? "", external_url: d.external_url ?? "", is_published: d.is_published, sort_order: d.sort_order },
    );
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim()) return toast.error("Judul wajib diisi.");
    if (file && file.size > MAX_FILE) return toast.error("Ukuran file maksimal 50 MB.");
    if (form.external_url && !/^https:\/\//.test(form.external_url)) return toast.error("Link harus diawali https://");
    if (form.file_type === "video" && !form.external_url.trim() && file && !isVideoFile(file.name)) return toast.error("Isi dulu link videonya ya. File yang diupload jadi file latihan buat didownload.");
    setSaving(true);
    const supabase = createClient();
    const current = editing !== "new" ? editing : null;
    let file_path = removeFile ? null : current?.file_path ?? null;
    let preview_path = current?.preview_path ?? null;
    const stamp = Date.now();

    if (file) {
      const folder = cats.find((c) => c.id === form.category_id)?.product ?? "career";
      const path = `${folder}/documents/${stamp}-${safeName(file.name)}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined });
      if (error) {
        setSaving(false);
        return toast.error("Upload file gagal: " + error.message);
      }
      if (current?.file_path) await supabase.storage.from(BUCKET).remove([current.file_path]);
      file_path = path;
    } else if (removeFile && current?.file_path) {
      await supabase.storage.from(BUCKET).remove([current.file_path]);
    }
    if (preview) {
      const folder = cats.find((c) => c.id === form.category_id)?.product ?? "career";
      const path = `${folder}/previews/${stamp}-${safeName(preview.name)}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, preview, { contentType: preview.type });
      if (error) {
        setSaving(false);
        return toast.error("Upload preview gagal: " + error.message);
      }
      if (current?.preview_path) await supabase.storage.from(BUCKET).remove([current.preview_path]);
      preview_path = path;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      category_id: form.category_id || null,
      file_type: form.file_type,
      language: form.language || null,
      external_url: form.external_url.trim() || null,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
      file_path,
      preview_path,
    };
    const { error } = current ? await supabase.from("career_documents").update(payload).eq("id", current.id) : await supabase.from("career_documents").insert(payload);
    setSaving(false);
    if (error) return toast.error("Gagal menyimpan: " + error.message);
    toast.success(current ? "Dokumen diperbarui." : "Dokumen ditambahkan.");
    setEditing(null);
    load();
  }

  async function togglePublish(d: CareerDocument) {
    const { error } = await createClient().from("career_documents").update({ is_published: !d.is_published }).eq("id", d.id);
    if (error) return toast.error(error.message);
    load();
  }

  async function download(d: CareerDocument) {
    if (!d.file_path) return;
    const { data, error } = await createClient().storage.from(BUCKET).createSignedUrl(d.file_path, 60, { download: true });
    if (error || !data) return toast.error(error?.message ?? "Gagal");
    window.location.assign(data.signedUrl);
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    const supabase = createClient();
    const paths = [del.file_path, del.preview_path].filter(Boolean) as string[];
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
    const { error } = await supabase.from("career_documents").delete().eq("id", del.id);
    setDeleting(false);
    if (error) return toast.error(error.message);
    toast.success("Dokumen dihapus.");
    setDel(null);
    load();
  }

  return (
    <div>
      <Toolbar query={query} setQuery={setQuery} onAdd={() => open("new")} addLabel="Unggah Dokumen">
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="sm:w-52">
          <option value="all">Semua kategori</option>
          {docCats.map((c) => (
            <option key={c.id} value={c.id}>
              {PRODUCT_META[c.product]?.short} · {c.name}
            </option>
          ))}
        </Select>
      </Toolbar>
      {!docs ? (
        <Spinner />
      ) : (
        <ul className="divide-y divide-navy-100/60 overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          {filtered.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy-dark">{d.title}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <Badge tone="gray">{catName(d.category_id)}</Badge>
                  <Badge>{FILE_TYPE_LABEL[d.file_type]}</Badge>
                  {d.language && <Badge tone="yellow">{LANGUAGE_LABEL[d.language]}</Badge>}
                  {d.file_path ? <Badge tone="green">File terunggah</Badge> : d.external_url ? <Badge tone="blue">Link</Badge> : <Badge tone="red">Belum ada file</Badge>}
                  {!d.is_published && <Badge tone="gray">Draft</Badge>}
                </div>
              </div>
              <RowBtns
                onEdit={() => open(d)}
                onDelete={() => setDel(d)}
                extra={
                  <>
                    {d.file_path && (
                      <button onClick={() => download(d)} className="rounded-lg p-2 text-slate-500 hover:bg-light hover:text-navy" aria-label="Download">
                        <Download className="h-4 w-4" />
                      </button>
                    )}
                    <button onClick={() => togglePublish(d)} className="rounded-lg p-2 text-slate-500 hover:bg-light hover:text-navy" aria-label={d.is_published ? "Jadikan draft" : "Publikasikan"} title={d.is_published ? "Jadikan draft" : "Publikasikan"}>
                      {d.is_published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                  </>
                }
              />
            </li>
          ))}
          {filtered.length === 0 && <li className="p-10 text-center text-sm text-slate-500">Belum ada dokumen.</li>}
        </ul>
      )}

      <Modal open={!!editing && !!form} onClose={() => setEditing(null)} title={editing === "new" ? "Unggah Dokumen" : "Edit Dokumen"} wide>
        {form && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Judul *">
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Deskripsi">
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Field>
            </div>
            <Field label="Kategori">
              <Select value={form.category_id} onChange={(e) => {
                const isVideoCat = !!cats.find((c) => c.id === e.target.value)?.slug.includes("video");
                setForm({ ...form, category_id: e.target.value, file_type: isVideoCat ? "video" : form.file_type === "video" ? "docx" : form.file_type });
              }}>
                <option value="">Tanpa kategori</option>
                {docCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {PRODUCT_META[c.product]?.short} · {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Jenis File">
              <Select value={form.file_type} onChange={(e) => setForm({ ...form, file_type: e.target.value as FileType })}>
                {Object.entries(FILE_TYPE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Bahasa">
              <Select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                <option value="">-</option>
                {Object.entries(LANGUAGE_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Urutan">
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </Field>
            <div className="sm:col-span-2">
              {form.file_type === "video" ? (
                <Field label="Link video" hint="Paling gampang: upload ke YouTube (pilih Unlisted/Tidak publik) atau Google Drive (akses: siapa saja yang punya link), lalu tempel link-nya di sini. Videonya bakal diputar langsung di web. Mau sekalian kasih file Excel latihan? Upload di kolom file di bawah, nanti muncul tombol Download Excel.">
                  <Input placeholder="https://youtu.be/... atau https://drive.google.com/file/d/..." value={form.external_url} onChange={(e) => setForm({ ...form, external_url: e.target.value })} />
                </Field>
              ) : (
                <Field label={form.file_type === "link" ? "Link" : "Link template (opsional)"} hint={form.file_type === "link" ? "Contoh: link Google Form tes sertifikat. Dibuka di tab baru." : "Google Docs / Slides / Canva. Dipakai untuk tombol Open Template."}>
                  <Input placeholder="https://..." value={form.external_url} onChange={(e) => setForm({ ...form, external_url: e.target.value })} />
                </Field>
              )}
            </div>
            <FilePick
              icon={<FileUp className="h-4 w-4" />}
              label={form.file_type === "video" ? "File latihan Excel buat didownload member (opsional)" : "File template (DOCX, PDF, PPTX, XLSX)"}
              accept={form.file_type === "video" ? ".xlsx,.xls,.xlsm,.csv,.pdf,.docx,video/mp4,video/webm,.mp4,.webm,.mov" : ".docx,.pdf,.pptx,.xlsx,.doc,.ppt,.xls"}
              file={file} onPick={setFile} current={editing !== "new" ? editing?.file_path : null} onRemoveCurrent={() => setRemoveFile(true)} removed={removeFile} />
            <FilePick icon={<ImageUp className="h-4 w-4" />} label="Gambar preview (PNG/JPG)" accept="image/png,image/jpeg,image/webp" file={preview} onPick={setPreview} current={editing !== "new" ? editing?.preview_path : null} />
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="h-4 w-4 accent-navy" />
              Tampilkan ke member (publish)
            </label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Batal
              </Button>
              <Button type="submit" variant="navy" loading={saving}>
                Simpan
              </Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDelete label={del?.title ?? null} onCancel={() => setDel(null)} onConfirm={remove} busy={deleting} />
    </div>
  );
}

function FilePick({ icon, label, accept, file, onPick, current, onRemoveCurrent, removed }: { icon: ReactNode; label: string; accept: string; file: File | null; onPick: (f: File | null) => void; current?: string | null; onRemoveCurrent?: () => void; removed?: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-navy-100 p-3.5">
      <p className="flex items-center gap-2 text-sm font-semibold text-navy-dark">
        {icon} {label}
      </p>
      {current && !file && !removed && (
        <p className="mt-1.5 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">Saat ini: {current.split("/").pop()}</span>
          {onRemoveCurrent && (
            <button type="button" onClick={onRemoveCurrent} className="shrink-0 font-semibold text-red-600">
              Hapus
            </button>
          )}
        </p>
      )}
      {removed && !file && <p className="mt-1.5 text-xs text-red-600">File akan dihapus saat disimpan.</p>}
      <input type="file" accept={accept} onChange={(e) => onPick(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-navy" />
    </div>
  );
}

/* ========================= MATERI PANDUAN ========================= */
export function LearningTab() {
  const toast = useToast();
  const { cats } = useCategories();
  const [items, setItems] = useState<LearningMaterial[] | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<LearningMaterial | "new" | null>(null);
  const [form, setForm] = useState({ title: "", slug: "", summary: "", content: "", read_minutes: 5, category_id: "", is_published: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<LearningMaterial | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data } = await createClient().from("learning_materials").select("*").order("sort_order");
    setItems((data ?? []) as LearningMaterial[]);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(), [load]);

  function open(m: LearningMaterial | "new") {
    setEditing(m);
    setForm(
      m === "new"
        ? { title: "", slug: "", summary: "", content: "", read_minutes: 5, category_id: cats.find((c) => c.kind === "learning")?.id ?? "", is_published: true, sort_order: (items?.length ?? 0) + 1 }
        : { title: m.title, slug: m.slug, summary: m.summary ?? "", content: m.content, read_minutes: m.read_minutes, category_id: m.category_id ?? "", is_published: m.is_published, sort_order: m.sort_order },
    );
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Judul wajib diisi.");
    const slug = (form.slug || form.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    const payload = { ...form, slug, title: form.title.trim(), summary: form.summary || null, category_id: form.category_id || null };
    const supabase = createClient();
    const { error } = editing !== "new" && editing ? await supabase.from("learning_materials").update(payload).eq("id", editing.id) : await supabase.from("learning_materials").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message.includes("duplicate") ? "Slug sudah dipakai materi lain." : error.message);
    toast.success("Materi disimpan.");
    setEditing(null);
    load();
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    const { error } = await createClient().from("learning_materials").delete().eq("id", del.id);
    setDeleting(false);
    if (error) return toast.error(error.message);
    toast.success("Materi dihapus.");
    setDel(null);
    load();
  }

  const filtered = (items ?? []).filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <Toolbar query={query} setQuery={setQuery} onAdd={() => open("new")} addLabel="Tambah Materi" />
      {!items ? (
        <Spinner />
      ) : (
        <ul className="divide-y divide-navy-100/60 overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          {filtered.map((m) => (
            <li key={m.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy-dark">{m.title}</p>
                <p className="truncate text-sm text-slate-500">{m.summary}</p>
              </div>
              {!m.is_published && <Badge tone="gray">Draft</Badge>}
              <RowBtns onEdit={() => open(m)} onDelete={() => setDel(m)} />
            </li>
          ))}
          {filtered.length === 0 && <li className="p-10 text-center text-sm text-slate-500">Belum ada materi.</li>}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Tambah Materi" : "Edit Materi"} wide>
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul *">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Slug URL" hint="Kosongkan untuk dibuat otomatis.">
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Ringkasan">
              <Input value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Isi materi" hint="Format: '## Judul' untuk subjudul, '- ' untuk daftar, **teks** untuk tebal.">
              <Textarea className="min-h-64 font-mono text-[13px]" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </Field>
          </div>
          <Field label="Kategori">
            <Select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">Tanpa kategori</option>
              {cats
                .filter((c) => c.kind === "learning")
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {PRODUCT_META[c.product]?.short} · {c.name}
                  </option>
                ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Menit baca">
              <Input type="number" min={1} value={form.read_minutes} onChange={(e) => setForm({ ...form, read_minutes: Number(e.target.value) })} />
            </Field>
            <Field label="Urutan">
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="h-4 w-4 accent-navy" />
            Publish ke member
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>
      <ConfirmDelete label={del?.title ?? null} onCancel={() => setDel(null)} onConfirm={remove} busy={deleting} />
    </div>
  );
}

/* ========================= PERTANYAAN INTERVIEW ========================= */
export function QuestionsTab() {
  const toast = useToast();
  const [items, setItems] = useState<InterviewQuestion[] | null>(null);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState<InterviewQuestion | "new" | null>(null);
  const [form, setForm] = useState({ category: "hr" as QuestionCategory, question: "", sample_answer: "", tips: "", is_published: true, sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<InterviewQuestion | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const { data } = await createClient().from("interview_questions").select("*").order("category").order("sort_order");
    setItems((data ?? []) as InterviewQuestion[]);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void load(), [load]);

  function open(q: InterviewQuestion | "new") {
    setEditing(q);
    setForm(
      q === "new"
        ? { category: (cat !== "all" ? cat : "hr") as QuestionCategory, question: "", sample_answer: "", tips: "", is_published: true, sort_order: (items?.length ?? 0) + 1 }
        : { category: q.category, question: q.question, sample_answer: q.sample_answer ?? "", tips: q.tips ?? "", is_published: q.is_published, sort_order: q.sort_order },
    );
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form.question.trim()) return toast.error("Pertanyaan wajib diisi.");
    setSaving(true);
    const payload = { ...form, question: form.question.trim(), sample_answer: form.sample_answer || null, tips: form.tips || null };
    const supabase = createClient();
    const { error } = editing !== "new" && editing ? await supabase.from("interview_questions").update(payload).eq("id", editing.id) : await supabase.from("interview_questions").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Pertanyaan disimpan.");
    setEditing(null);
    load();
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    const { error } = await createClient().from("interview_questions").delete().eq("id", del.id);
    setDeleting(false);
    if (error) return toast.error(error.message);
    toast.success("Pertanyaan dihapus.");
    setDel(null);
    load();
  }

  const filtered = (items ?? []).filter((q) => (cat === "all" || q.category === cat) && q.question.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <Toolbar query={query} setQuery={setQuery} onAdd={() => open("new")} addLabel="Tambah Pertanyaan">
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="sm:w-52">
          <option value="all">Semua kategori</option>
          {QUESTION_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Select>
      </Toolbar>
      <p className="mb-3 text-sm text-slate-500">{items?.length ?? 0} pertanyaan total</p>
      {!items ? (
        <Spinner />
      ) : (
        <ul className="divide-y divide-navy-100/60 overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          {filtered.map((q) => (
            <li key={q.id} className="flex items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy-dark">{q.question}</p>
                <div className="mt-1 flex gap-1.5">
                  <Badge tone="gray">{QUESTION_CATEGORIES.find((c) => c.value === q.category)?.label}</Badge>
                  {!q.sample_answer && <Badge tone="yellow">Belum ada contoh jawaban</Badge>}
                  {!q.is_published && <Badge tone="gray">Draft</Badge>}
                </div>
              </div>
              <RowBtns onEdit={() => open(q)} onDelete={() => setDel(q)} />
            </li>
          ))}
          {filtered.length === 0 && <li className="p-10 text-center text-sm text-slate-500">Belum ada pertanyaan.</li>}
        </ul>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Tambah Pertanyaan" : "Edit Pertanyaan"} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Kategori">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as QuestionCategory })}>
                {QUESTION_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Urutan">
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Pertanyaan *">
            <Textarea className="min-h-16" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
          </Field>
          <Field label="Contoh jawaban">
            <Textarea className="min-h-32" value={form.sample_answer} onChange={(e) => setForm({ ...form, sample_answer: e.target.value })} />
          </Field>
          <Field label="Tips menjawab">
            <Textarea value={form.tips} onChange={(e) => setForm({ ...form, tips: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="h-4 w-4 accent-navy" />
            Publish ke member
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>
      <ConfirmDelete label={del?.question ?? null} onCancel={() => setDel(null)} onConfirm={remove} busy={deleting} />
    </div>
  );
}

/* ========================= KATEGORI ========================= */
export function CategoriesTab() {
  const toast = useToast();
  const { cats, reload } = useCategories();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "", kind: "document" as Category["kind"], product: "career" as ProductSlug, sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState("");

  function open(c: Category | "new") {
    setEditing(c);
    setForm(c === "new" ? { name: "", slug: "", description: "", kind: "document", product: "career", sort_order: cats.length + 1 } : { name: c.name, slug: c.slug, description: c.description ?? "", kind: c.kind, product: c.product, sort_order: c.sort_order });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Nama kategori wajib diisi.");
    const slug = (form.slug || form.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaving(true);
    const payload = { ...form, slug, name: form.name.trim(), description: form.description || null };
    const supabase = createClient();
    const { error } = editing !== "new" && editing ? await supabase.from("material_categories").update(payload).eq("id", editing.id) : await supabase.from("material_categories").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message.includes("duplicate") ? "Slug sudah dipakai." : error.message);
    toast.success("Kategori disimpan.");
    setEditing(null);
    reload();
  }

  async function remove() {
    if (!del) return;
    setDeleting(true);
    const { error } = await createClient().from("material_categories").delete().eq("id", del.id);
    setDeleting(false);
    if (error) return toast.error(error.message);
    toast.success("Kategori dihapus. Dokumen di dalamnya menjadi tanpa kategori.");
    setDel(null);
    reload();
  }

  const filtered = cats.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <Toolbar query={query} setQuery={setQuery} onAdd={() => open("new")} addLabel="Tambah Kategori" />
      <ul className="divide-y divide-navy-100/60 overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft">
        {filtered.map((c) => (
          <li key={c.id} className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-navy-dark">{c.name}</p>
              <p className="text-xs text-slate-500">
                {PRODUCT_META[c.product]?.emoji} {PRODUCT_META[c.product]?.short} · /{c.slug} · {c.kind === "document" ? "Dokumen" : "Materi"}
              </p>
            </div>
            <RowBtns onEdit={() => open(c)} onDelete={() => setDel(c)} />
          </li>
        ))}
      </ul>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Tambah Kategori" : "Edit Kategori"}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Nama *">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Slug" hint="Dipakai di URL, contoh: cv-ats">
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </Field>
          <Field label="Deskripsi">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Field label="Produk" hint="Isi kategori ini cuma kebuka buat pemilik produk ini.">
            <Select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value as ProductSlug })}>
              {PRODUCT_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PRODUCT_META[p].emoji} {PRODUCT_META[p].short}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Jenis">
              <Select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Category["kind"] })}>
                <option value="document">Dokumen</option>
                <option value="learning">Materi</option>
              </Select>
            </Field>
            <Field label="Urutan">
              <Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Batal
            </Button>
            <Button type="submit" variant="navy" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>
      <ConfirmDelete label={del?.name ?? null} onCancel={() => setDel(null)} onConfirm={remove} busy={deleting} />
    </div>
  );
}
