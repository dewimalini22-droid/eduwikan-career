"use client";

import { useState } from "react";
import { CategoriesTab, DocumentsTab, LearningTab, QuestionsTab } from "@/components/admin/content-tabs";
import { PageHeader } from "@/components/ui/primitives";

const TABS = [
  { id: "documents", label: "Dokumen & File" },
  { id: "learning", label: "Materi Panduan" },
  { id: "questions", label: "Pertanyaan Interview" },
  { id: "categories", label: "Kategori" },
] as const;

export default function AdminMaterialsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("documents");
  return (
    <div className="animate-fade-up">
      <PageHeader title="Materi & File" description="Unggah, edit, dan hapus materi. File disimpan di Supabase Storage (bucket privat 'materials')." />
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-soft">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-navy text-white" : "text-slate-600 hover:bg-light"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "documents" && <DocumentsTab />}
      {tab === "learning" && <LearningTab />}
      {tab === "questions" && <QuestionsTab />}
      {tab === "categories" && <CategoriesTab />}
    </div>
  );
}
