"use client";

import { ArrowLeft, CheckCircle2, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SimpleMarkdown } from "@/components/dashboard/markdown";
import { useMember } from "@/components/dashboard/member-context";
import { Button, ButtonLink, Card, Spinner } from "@/components/ui/primitives";
import { PRODUCT_META } from "@/lib/constants";
import { useToast } from "@/components/ui/toast";
import { logActivity, setCompleted, trackOpen } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import type { LearningMaterial } from "@/lib/types";

export default function MaterialDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, sections } = useMember();
  const toast = useToast();
  const [item, setItem] = useState<LearningMaterial | null | undefined>(undefined);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data } = await supabase.from("learning_materials").select("*").eq("slug", slug).maybeSingle();
      setItem((data as LearningMaterial) ?? null);
      if (data) {
        trackOpen(user.id, "material", data.slug, data.title);
        const { data: p } = await supabase.from("user_progress").select("completed").eq("user_id", user.id).eq("item_type", "material").eq("item_id", data.slug).maybeSingle();
        setDone(!!p?.completed);
      }
    })();
  }, [slug, user.id]);

  async function toggle() {
    if (!item) return;
    setSaving(true);
    const err = await setCompleted(user.id, "material", item.slug, item.title, !done);
    setSaving(false);
    if (err) return toast.error(err.message);
    if (!done) {
      toast.success("Materi selesai. Mantap, lanjut terus!");
      logActivity(user.id, "material_done", { title: item.title });
    }
    setDone(!done);
  }

  const backSection = item && item.product !== "career" ? sections.find((c) => c.id === item.category_id) : undefined;
  const backHref = item && item.product !== "career" ? (backSection ? `${PRODUCT_META[item.product].href}/${backSection.slug}` : PRODUCT_META[item.product].href) : "/dashboard/materials";

  return (
    <div className="animate-fade-up">
      <Link href={backHref} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy">
        <ArrowLeft className="h-4 w-4" /> {backSection ? backSection.name : "Semua materi"}
      </Link>
      <>
        {item === undefined ? (
          <Spinner />
        ) : item === null ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-100 bg-white px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-brand-yellow">
              <Lock className="h-6 w-6" />
            </span>
            <p className="mt-5 text-lg font-bold text-navy-dark">Materi ini kekunci atau udah nggak ada</p>
            <p className="mt-2 max-w-md text-sm text-slate-500">Materi cuma bisa dibuka sama pemilik produknya. Cek produk mana yang udah kamu punya ya.</p>
            <ButtonLink href="/dashboard/produk" className="mt-6">
              Lihat Produk
            </ButtonLink>
          </div>
        ) : (
          <Card className="mx-auto max-w-3xl p-6 sm:p-10">
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5" /> {item.read_minutes} menit baca
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-navy-dark sm:text-3xl">{item.title}</h1>
            {item.summary && <p className="mt-2 text-slate-500">{item.summary}</p>}
            <hr className="my-6 border-navy-100/70" />
            <SimpleMarkdown text={item.content} />
            <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant={done ? "outline" : "primary"} onClick={toggle} loading={saving}>
                <CheckCircle2 className="h-4 w-4" /> {done ? "Sudah selesai (batalkan)" : "Tandai Selesai"}
              </Button>
              {done && <ButtonLink href="/dashboard">Lanjut ke langkah berikutnya</ButtonLink>}
            </div>
          </Card>
        )}
      </>
    </div>
  );
}
