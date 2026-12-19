"use client";

import { CheckCircle2, Download, ExternalLink, FileSpreadsheet, FileText, FolderOpen, Link2, Play, PlayCircle, Presentation, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AccessBanner, AccessGate } from "@/components/dashboard/access-gate";
import { useMember } from "@/components/dashboard/member-context";
import { Badge, Button, EmptyState, PageHeader, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { FILE_TYPE_LABEL, LANGUAGE_LABEL } from "@/lib/constants";
import { logActivity, setCompleted, trackOpen } from "@/lib/progress";
import { isVideoFile, videoEmbedUrl, videoThumb } from "@/lib/sections";
import { createClient } from "@/lib/supabase/client";
import type { CareerDocument, Category, ProductSlug } from "@/lib/types";

const TYPE_ICON = { docx: FileText, pdf: FileText, pptx: Presentation, xlsx: FileSpreadsheet, gdocs: Link2, link: Link2, video: PlayCircle };
const TYPE_COLOR = { docx: "bg-sky-50 text-sky-700", pdf: "bg-red-50 text-red-600", pptx: "bg-orange-50 text-orange-600", xlsx: "bg-emerald-50 text-emerald-700", gdocs: "bg-navy-50 text-navy", link: "bg-navy-50 text-navy", video: "bg-brand-yellow/25 text-navy" };

export function DocumentLibrary({ categorySlug, product = "career", embedded = false }: { categorySlug?: string; product?: ProductSlug; embedded?: boolean }) {
  const { user, can } = useMember();
  const hasAccess = can(product);
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [docs, setDocs] = useState<CareerDocument[] | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [player, setPlayer] = useState<{ doc: CareerDocument; embed?: string; src?: string } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data: cats } = await supabase.from("material_categories").select("*").eq("kind", "document").eq("product", product).order("sort_order");
      setCategories((cats ?? []) as Category[]);
      if (!hasAccess) {
        setDocs([]);
        return;
      }
      let q = supabase.from("career_documents").select("*").eq("product", product).order("sort_order");
      const cat = (cats ?? []).find((c) => c.slug === categorySlug);
      if (categorySlug && cat) q = q.eq("category_id", cat.id);
      const [{ data, error }, { data: prog }] = await Promise.all([q, supabase.from("user_progress").select("item_id").eq("user_id", user.id).eq("item_type", "document").eq("completed", true)]);
      if (error) toast.error("Gagal memuat dokumen: " + error.message);
      const list = (data ?? []) as CareerDocument[];
      setDocs(list);
      setDone(new Set((prog ?? []).map((p) => p.item_id)));
      const withPreview = list.filter((d) => d.preview_path);
      if (withPreview.length) {
        const { data: signed } = await supabase.storage.from("materials").createSignedUrls(withPreview.map((d) => d.preview_path!), 3600);
        const map: Record<string, string> = {};
        signed?.forEach((s, i) => s.signedUrl && (map[withPreview[i].id] = s.signedUrl));
        setPreviews(map);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug, hasAccess, product, user.id]);

  const current = categories.find((c) => c.slug === categorySlug);

  async function download(doc: CareerDocument) {
    if (!doc.file_path) return;
    setBusy(doc.id + "dl");
    const ext = doc.file_path.split(".").pop();
    const name = doc.file_type === "video" ? `File latihan - ${doc.title}` : doc.title;
    const { data, error } = await createClient().storage.from("materials").createSignedUrl(doc.file_path, 120, { download: `${name}.${ext}` });
    setBusy(null);
    if (error || !data) return toast.error("Yah, link download-nya gagal dibuat. " + (error?.message ?? ""));
    window.location.assign(data.signedUrl);
    toast.success("Download dimulai, cek folder unduhanmu ya.");
    if (doc.file_type !== "video") markDone(doc, true);
    logActivity(user.id, "download", { title: doc.title, id: doc.id });
  }

  async function openTemplate(doc: CareerDocument) {
    let url = doc.external_url;
    if (!url && doc.file_path) {
      const { data } = await createClient().storage.from("materials").createSignedUrl(doc.file_path, 600);
      url = data?.signedUrl ?? null;
    }
    if (!url) return toast.error("Template-nya belum tersedia.");
    window.open(url, "_blank", "noopener,noreferrer");
    trackOpen(user.id, "document", doc.id, doc.title);
    logActivity(user.id, "open_template", { title: doc.title, id: doc.id });
  }

  async function watch(doc: CareerDocument) {
    const embed = videoEmbedUrl(doc.external_url);
    if (embed) setPlayer({ doc, embed });
    else if (doc.file_path && isVideoFile(doc.file_path)) {
      setBusy(doc.id + "play");
      const { data, error } = await createClient().storage.from("materials").createSignedUrl(doc.file_path, 3600);
      setBusy(null);
      if (error || !data) return toast.error("Videonya gagal dibuka. " + (error?.message ?? ""));
      setPlayer({ doc, src: data.signedUrl });
    } else if (doc.external_url) window.open(doc.external_url, "_blank", "noopener,noreferrer");
    else return toast.error("Videonya belum tersedia.");
    trackOpen(user.id, "document", doc.id, doc.title);
    logActivity(user.id, "watch_video", { title: doc.title, id: doc.id });
    if (!done.has(doc.id)) markDone(doc, true);
  }

  async function markDone(doc: CareerDocument, value: boolean) {
    const err = await setCompleted(user.id, "document", doc.id, doc.title, value);
    if (err) return toast.error(err.message);
    setDone((s) => {
      const n = new Set(s);
      if (value) n.add(doc.id);
      else n.delete(doc.id);
      return n;
    });
  }

  return (
    <div className={embedded ? "" : "animate-fade-up"}>
      {!embedded && (
        <>
          <AccessBanner product={product} />
          <PageHeader
            title={current ? current.name : "My Career Documents"}
            description={current?.description ?? "Semua template lamaran kerja, tinggal download dan edit sesuai datamu."}
          />
          <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
            <CategoryPill href="/dashboard/documents" active={!categorySlug} label="Semua" />
            {categories.map((c) => (
              <CategoryPill key={c.id} href={`/dashboard/documents/${c.slug}`} active={c.slug === categorySlug} label={c.name} />
            ))}
          </div>
        </>
      )}

      <AccessGate product={product}>
        {!docs ? (
          <Spinner />
        ) : docs.length === 0 ? (
          <EmptyState icon={<FolderOpen className="h-6 w-6" />} title="Belum ada file di sini" description="File-nya segera hadir, tunggu ya." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {docs.map((d) => {
              const Icon = TYPE_ICON[d.file_type] ?? FileText;
              const available = !!d.file_path || !!d.external_url;
              const isVideo = d.file_type === "video";
              const linkOnly = !isVideo && !d.file_path && (d.file_type === "link" || d.file_type === "gdocs");
              const thumb = isVideo ? videoThumb(d.external_url) : null;
              const practiceFile = isVideo && !!d.file_path && !isVideoFile(d.file_path);
              return (
                <article key={d.id} className="flex flex-col overflow-hidden rounded-2xl border border-navy-100/70 bg-white shadow-soft">
                  <div className="relative flex aspect-[16/10] items-center justify-center bg-light">
                    {previews[d.id] ? (
                      <Image src={previews[d.id]} alt={`Preview ${d.title}`} fill className="object-cover object-top" unoptimized />
                    ) : isVideo ? (
                      <button type="button" onClick={() => available && watch(d)} className="group absolute inset-0 flex items-center justify-center bg-navy" aria-label={`Tonton ${d.title}`}>
                        {thumb && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                        )}
                        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-brand-yellow text-navy shadow-card transition group-hover:scale-110">
                          <Play className="ml-1 h-6 w-6 fill-current" />
                        </span>
                      </button>
                    ) : (
                      <div className="w-2/3 rounded-lg bg-white p-4 shadow-soft">
                        <div className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${TYPE_COLOR[d.file_type]}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-1.5 w-3/4 rounded bg-navy-100" />
                          <div className="h-1.5 w-full rounded bg-light" />
                          <div className="h-1.5 w-5/6 rounded bg-light" />
                          <div className="h-1.5 w-2/3 rounded bg-light" />
                        </div>
                      </div>
                    )}
                    {done.has(d.id) && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        <CheckCircle2 className="h-3 w-3" /> {isVideo ? "Sudah ditonton" : "Sudah dipakai"}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge>{FILE_TYPE_LABEL[d.file_type]}</Badge>
                      {d.language && <Badge tone="yellow">{LANGUAGE_LABEL[d.language]}</Badge>}
                    </div>
                    <h3 className="mt-3 font-bold text-navy-dark">{d.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-500">{d.description}</p>
                    {available && isVideo ? (
                      <div className={`mt-5 grid gap-2 ${practiceFile ? "grid-cols-2" : ""}`}>
                        {(d.external_url || isVideoFile(d.file_path)) && (
                          <Button size="sm" variant="navy" className="whitespace-nowrap" onClick={() => watch(d)} loading={busy === d.id + "play"}>
                            <Play className="h-4 w-4" /> Tonton Video
                          </Button>
                        )}
                        {practiceFile && (
                          <Button size="sm" variant="outline" className="whitespace-nowrap" onClick={() => download(d)} loading={busy === d.id + "dl"}>
                            <Download className="h-4 w-4" /> {fileLabel(d.file_path)}
                          </Button>
                        )}
                      </div>
                    ) : available && linkOnly ? (
                      <Button size="sm" variant="navy" className="mt-5" onClick={() => openTemplate(d)}>
                        <ExternalLink className="h-4 w-4" /> Buka Link
                      </Button>
                    ) : available ? (
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        <Button size="sm" variant="navy" onClick={() => download(d)} disabled={!d.file_path} loading={busy === d.id + "dl"} title={d.file_path ? "" : "Hanya tersedia sebagai link"}>
                          <Download className="h-4 w-4" /> Download
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openTemplate(d)}>
                          <ExternalLink className="h-4 w-4" /> Open Template
                        </Button>
                      </div>
                    ) : (
                      <p className="mt-5 rounded-lg bg-light px-3 py-2 text-center text-xs font-medium text-slate-500">{isVideo ? "Videonya lagi disiapin admin" : linkOnly ? "Link-nya lagi disiapin admin" : "File-nya lagi disiapin admin"}</p>
                    )}
                    {available && (
                      <button onClick={() => markDone(d, !done.has(d.id))} className="mt-3 text-xs font-semibold text-slate-500 hover:text-navy">
                        {done.has(d.id) ? (isVideo ? "Tandai belum ditonton" : "Tandai belum dipakai") : isVideo ? "Tandai sudah ditonton" : "Tandai sudah dipakai"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AccessGate>

      {player && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/80 p-4" onClick={() => setPlayer(null)} role="dialog" aria-modal="true" aria-label={player.doc.title}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3 text-white">
              <p className="truncate font-bold">{player.doc.title}</p>
              <div className="flex shrink-0 items-center gap-2">
              {player.doc.file_path && !isVideoFile(player.doc.file_path) && (
                <Button size="sm" variant="primary" className="whitespace-nowrap" onClick={() => download(player.doc)} loading={busy === player.doc.id + "dl"}>
                  <Download className="h-4 w-4" /> {fileLabel(player.doc.file_path)}
                </Button>
              )}
              <button onClick={() => setPlayer(null)} className="rounded-lg p-1.5 text-white/80 hover:bg-white/10" aria-label="Tutup video">
                <X className="h-5 w-5" />
              </button>
              </div>
            </div>
            <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-card">
              {player.embed ? (
                <iframe src={player.embed} title={player.doc.title} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              ) : (
                <video src={player.src} controls autoPlay controlsList="nodownload" className="h-full w-full" />
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

function CategoryPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-navy text-white" : "border border-navy-100 bg-white text-slate-600 hover:border-navy hover:text-navy"}`}
    >
      {label}
    </Link>
  );
}

/** Label tombol download file latihan di item video, sesuai jenis filenya. */
function fileLabel(path: string | null) {
  const ext = path?.split(".").pop()?.toLowerCase() ?? "";
  if (["xlsx", "xls", "xlsm", "csv"].includes(ext)) return "Download Excel";
  if (ext === "pdf") return "Download PDF";
  return "Download File";
}
