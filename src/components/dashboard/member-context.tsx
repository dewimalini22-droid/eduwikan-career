"use client";

import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product, ProductAccess, ProductSlug, Profile, Role } from "@/lib/types";

type MemberState = {
  user: User;
  profile: Profile | null;
  role: Role;
  products: Product[];
  accessRows: ProductAccess[];
  /** bagian-bagian produk Excel & Accounting (buat menu samping) */
  sections: Category[];
  /** akses aktif per produk */
  access: Record<ProductSlug, boolean>;
  /** akses produk Career (fitur karier lama) */
  hasAccess: boolean;
  can: (product: ProductSlug) => boolean;
  refresh: () => Promise<void>;
};

const MemberContext = createContext<MemberState | null>(null);

export function isAccessActive(a: Pick<ProductAccess, "status" | "expires_at"> | null | undefined) {
  if (!a || a.status !== "active") return false;
  return !a.expires_at || new Date(a.expires_at) > new Date();
}

export function computeAccess(rows: ProductAccess[], role: Role): Record<ProductSlug, boolean> {
  const admin = role === "admin";
  const has = (p: ProductSlug) => admin || rows.some((r) => r.product === p && isAccessActive(r));
  return { excel: has("excel"), accounting: has("accounting"), career: has("career") };
}

export function useMemberLoader() {
  const [state, setState] = useState<Omit<MemberState, "refresh" | "can"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: auth, error: authErr } = await supabase.auth.getUser();
    if (authErr || !auth.user) {
      setError("unauthenticated");
      return;
    }
    const uid = auth.user.id;
    const [p, r, a, prods, secs] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle(),
      supabase.from("product_access").select("*").eq("user_id", uid),
      supabase.from("products").select("*").order("sort_order"),
      supabase.from("material_categories").select("*").in("product", ["excel", "accounting"]).order("sort_order"),
    ]);
    if (p.error) setError(p.error.message);
    const role = (r.data?.role as Role) ?? "member";
    const accessRows = (a.data ?? []) as ProductAccess[];
    const access = computeAccess(accessRows, role);
    setState({
      user: auth.user,
      profile: (p.data as Profile) ?? null,
      role,
      products: (prods.data ?? []) as Product[],
      accessRows,
      sections: (secs.data ?? []) as Category[],
      access,
      hasAccess: access.career,
    });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return { state, error, load };
}

export function MemberProvider({ value, children }: { value: Omit<MemberState, "can">; children: ReactNode }) {
  const can = (p: ProductSlug) => value.access[p];
  return <MemberContext.Provider value={{ ...value, can }}>{children}</MemberContext.Provider>;
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) throw new Error("useMember harus di dalam MemberProvider");
  return ctx;
}
