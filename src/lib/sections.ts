import { createElement } from "react";
import { Award, BookOpen, Briefcase, ClipboardCheck, FileSpreadsheet, FolderOpen, PlayCircle, type LucideIcon } from "lucide-react";
import type { Category } from "@/lib/types";

/** Ikon bagian produk, ditebak dari slug/jenisnya biar bagian baru dari admin juga dapet ikon yang pas. */
export function sectionIcon(c: Pick<Category, "slug" | "kind">): LucideIcon {
  const s = c.slug;
  if (s.includes("video")) return PlayCircle;
  if (s.includes("sertifikat")) return Award;
  if (s.includes("latihan")) return ClipboardCheck;
  if (s.includes("admin") && c.kind === "learning") return Briefcase;
  if (c.kind === "learning") return BookOpen;
  if (s.includes("template") || s.includes("file")) return FileSpreadsheet;
  return FolderOpen;
}

/** Ubah link YouTube / Google Drive / Vimeo jadi link embed. null = nggak bisa di-embed. */
export function videoEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const id = (v: string | null | undefined) => (v && /^[\w-]{6,}$/.test(v) ? v : null);
  if (host === "youtu.be") {
    const v = id(u.pathname.slice(1).split("/")[0]);
    return v ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const parts = u.pathname.split("/").filter(Boolean);
    const v = id(u.searchParams.get("v")) ?? (["embed", "shorts", "live"].includes(parts[0]) ? id(parts[1]) : null);
    return v ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "drive.google.com") {
    const m = u.pathname.match(/\/file\/d\/([\w-]+)/);
    const v = id(m?.[1] ?? u.searchParams.get("id"));
    return v ? `https://drive.google.com/file/d/${v}/preview` : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const v = u.pathname.split("/").filter(Boolean).find((x) => /^\d+$/.test(x));
    return v ? `https://player.vimeo.com/video/${v}` : null;
  }
  return null;
}

/** Thumbnail YouTube (kalau ada). */
export function videoThumb(url: string | null | undefined): string | null {
  const e = videoEmbedUrl(url);
  const m = e?.match(/youtube-nocookie\.com\/embed\/([\w-]+)/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}

/** Komponen ikon bagian (biar nggak bikin komponen baru tiap render). */
export function SectionIcon({ section, className }: { section: Pick<Category, "slug" | "kind">; className?: string }) {
  return createElement(sectionIcon(section), { className });
}

/** File di storage ini video (MP4/WebM/MOV)? Kalau bukan, berarti file latihan (mis. Excel) yang nempel di item video. */
export function isVideoFile(path: string | null | undefined): boolean {
  return !!path && /\.(mp4|webm|mov|m4v)$/i.test(path);
}
