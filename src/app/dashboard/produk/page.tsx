"use client";

import { Suspense } from "react";
import { Spinner } from "@/components/ui/primitives";
import { PurchasesView } from "./purchases-view";

export default function ProdukPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <PurchasesView />
    </Suspense>
  );
}
