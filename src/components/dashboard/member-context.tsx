"use client";

import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Membership, Profile, Role } from "@/lib/types";

type MemberState = {
  user: User;
  profile: Profile | null;
  role: Role;
  membership: Membership | null;
  hasAccess: boolean;
  refresh: () => Promise<void>;
};

const MemberContext = createContext<MemberState | null>(null);

export function computeAccess(m: Membership | null, role: Role) {
  if (role === "admin") return true;
  if (!m || m.status !== "active") return false;
  return !m.expires_at || new Date(m.expires_at) > new Date();
}

export function useMemberLoader() {
  const [state, setState] = useState<Omit<MemberState, "refresh"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: auth, error: authErr } = await supabase.auth.getUser();
    if (authErr || !auth.user) {
      setError("unauthenticated");
      return;
    }
    const uid = auth.user.id;
    const [p, r, m] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid).maybeSingle(),
      supabase.from("memberships").select("*").eq("user_id", uid).maybeSingle(),
    ]);
    if (p.error) setError(p.error.message);
    const role = (r.data?.role as Role) ?? "member";
    const membership = (m.data as Membership) ?? null;
    setState({ user: auth.user, profile: (p.data as Profile) ?? null, role, membership, hasAccess: computeAccess(membership, role) });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return { state, error, load };
}

export function MemberProvider({ value, children }: { value: MemberState; children: ReactNode }) {
  return <MemberContext.Provider value={value}>{children}</MemberContext.Provider>;
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) throw new Error("useMember harus di dalam MemberProvider");
  return ctx;
}
