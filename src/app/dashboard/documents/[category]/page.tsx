"use client";

import { useParams } from "next/navigation";
import { DocumentLibrary } from "@/components/dashboard/document-library";

export default function DocumentCategoryPage() {
  const { category } = useParams<{ category: string }>();
  return <DocumentLibrary key={category} categorySlug={category} />;
}
