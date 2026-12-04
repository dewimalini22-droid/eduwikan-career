"use client";

import { useParams } from "next/navigation";
import { ProductHome } from "@/components/dashboard/product-home";

export default function Page() {
  const { bagian } = useParams<{ bagian: string }>();
  return <ProductHome product="accounting" section={bagian} />;
}
