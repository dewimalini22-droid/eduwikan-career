"use client";

import { Activity, ArrowLeft, FolderCog, HandCoins, LayoutDashboard, LogOut, Menu, Package, Receipt, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { MemberProvider, useMemberLoader } from "@/components/dashboard/member-context";
import { Spinner } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/products", label: "Produk & Harga", icon: Package },
  { href: "/admin/orders", label: "Pembayaran", icon: Receipt },
  { href: "/admin/affiliates", label: "Affiliate", icon: HandCoins },
  { href: "/admin/materials", label: "Materi & File", icon: FolderCog },
  { href: "/admin/activity", label: "Aktivitas", icon: Activity },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { state, error, load } = useMemberLoader();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (error === "unauthenticated") router.replace("/login");
    else if (state && state.role !== "admin") router.replace("/dashboard");
  }, [error, state, router]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  if (!state || state.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light">
        <Spinner label="Memeriksa akses admin..." />
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-dark text-white">
      <div className="flex h-[72px] items-center justify-between px-5">
        <Logo light href="/admin" />
        <button className="p-1.5 text-white/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <p className="px-6 pb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-yellow">Admin Panel</p>
      <nav className="flex-1 space-y-0.5 px-3">
        {NAV.map((n) => {
          const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}>
              <n.icon className={`h-4.5 w-4.5 ${active ? "text-brand-yellow" : ""}`} /> {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-white/10 p-3">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white">
          <ArrowLeft className="h-4.5 w-4.5" /> Ke Dashboard Member
        </Link>
        <button
          onClick={async () => {
            await createClient().auth.signOut();
            router.replace("/login");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4.5 w-4.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <MemberProvider value={{ ...state, refresh: load }}>
      <div className="min-h-screen bg-light">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">{sidebar}</aside>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-navy-dark/50" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72">{sidebar}</aside>
          </div>
        )}
        <div className="lg:pl-60">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-navy-100/70 bg-white/90 px-4 backdrop-blur-md sm:px-6">
            <button className="rounded-lg p-2 text-navy lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-navy-dark">Eduwikan · Admin</p>
            <p className="hidden text-sm text-slate-500 sm:block">{state.profile?.full_name || state.user.email}</p>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
        </div>
      </div>
    </MemberProvider>
  );
}
