"use client";

import {
  BookOpen,
  Briefcase,
  ClipboardCheck,
  FileSignature,
  FileText,
  FolderOpen,
  HandCoins,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  Presentation,
  ShieldCheck,
  ShoppingBag,
  Sheet,
  Calculator,
  Rocket,
  UserCircle,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { REMEMBER_KEY, SESSION_MARK_KEY } from "@/lib/session-flags";
import { createClient } from "@/lib/supabase/client";
import type { ProductSlug } from "@/lib/types";
import { initials } from "@/lib/utils";
import { sectionIcon } from "@/lib/sections";
import { MemberProvider, useMemberLoader } from "./member-context";

type NavItem = { href: string; label: string; icon: LucideIcon; sub?: boolean; product?: ProductSlug; heading?: string; soon?: boolean };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard },
  { href: "/dashboard/produk", label: "Produk & Pembelian", icon: ShoppingBag },
  { href: "/dashboard/kelas-interaktif", label: "Kelas Interaktif", icon: Video, soon: true },
  { heading: "Excel", href: "/dashboard/excel", label: "Excel & Template Admin", icon: Sheet, product: "excel" },
  { heading: "Accounting", href: "/dashboard/accounting", label: "Laporan Keuangan", icon: Calculator, product: "accounting" },
  { heading: "Career", href: "/dashboard/career", label: "Ringkasan Karier", icon: Rocket, product: "career" },
  { href: "/dashboard/documents", label: "My Career Documents", icon: FolderOpen, product: "career" },
  { href: "/dashboard/documents/cv-ats", label: "CV ATS", icon: FileText, sub: true, product: "career" },
  { href: "/dashboard/documents/cover-letter", label: "Cover Letter", icon: FileSignature, sub: true, product: "career" },
  { href: "/dashboard/documents/email-templates", label: "Email Templates", icon: Mail, sub: true, product: "career" },
  { href: "/dashboard/documents/portfolio", label: "Portfolio", icon: Presentation, sub: true, product: "career" },
  { href: "/dashboard/interview", label: "Interview Preparation", icon: MessageSquareText, product: "career" },
  { href: "/dashboard/interview/questions", label: "Interview Questions", icon: ClipboardCheck, sub: true, product: "career" },
  { href: "/dashboard/materials", label: "Materi & Panduan", icon: BookOpen, product: "career" },
  { href: "/dashboard/tracker", label: "Job Tracker", icon: Briefcase, product: "career" },
  { href: "/dashboard/checklist", label: "Career Checklist", icon: ListChecks, product: "career" },
  { heading: "Akun", href: "/dashboard/affiliate", label: "Affiliate", icon: HandCoins },
  { href: "/dashboard/account", label: "My Account", icon: UserCircle },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const { state, error, load } = useMemberLoader();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  // "Remember me" tidak dicentang: akhiri sesi bila browser sudah ditutup
  useEffect(() => {
    if (localStorage.getItem(REMEMBER_KEY) === "0" && !sessionStorage.getItem(SESSION_MARK_KEY)) {
      createClient()
        .auth.signOut()
        .then(() => router.replace("/login"));
    } else {
      sessionStorage.setItem(SESSION_MARK_KEY, "1");
      createClient().rpc("touch_last_seen").then(() => {});
    }
  }, [router]);

  useEffect(() => {
    if (error === "unauthenticated") router.replace("/login");
  }, [error, router]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    localStorage.removeItem(REMEMBER_KEY);
    toast.success("Kamu udah logout. Sampai jumpa lagi!");
    router.replace("/login");
    router.refresh();
  }

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light">
        {error && error !== "unauthenticated" ? <p className="text-sm text-red-600">Gagal memuat akun: {error}</p> : <Spinner label="Lagi nyiapin dashboard kamu..." />}
      </div>
    );
  }

  const name = state.profile?.full_name || state.user.email || "Member";
  // bagian-bagian Excel & Accounting diambil dari database, muncul sebagai sub-menu
  const nav: NavItem[] = NAV.flatMap((item) => {
    if (!item.heading || (item.product !== "excel" && item.product !== "accounting")) return [item];
    const subs = state.sections
      .filter((c) => c.product === item.product)
      .map((c) => ({ href: `${item.href}/${c.slug}`, label: c.name, icon: sectionIcon(c), sub: true, product: item.product }));
    return [{ ...item, label: "Ringkasan" }, ...subs];
  });
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || (pathname.startsWith(href + "/") && !nav.some((n) => n.href !== href && n.href.startsWith(href + "/") && pathname.startsWith(n.href))));

  const sidebar = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-[72px] items-center justify-between px-5">
        <Logo light href="/dashboard" />
        <button className="rounded-lg p-1.5 text-white/70 lg:hidden" onClick={() => setOpen(false)} aria-label="Tutup menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active = isActive(item.href);
          const locked = item.product ? !state.access[item.product] : false;
          return (
            <div key={item.href}>
            {item.heading && <p className="mb-1 mt-4 px-3 text-[11px] font-bold uppercase tracking-wider text-white/35">{item.heading}</p>}
            <Link
              href={item.href}
              className={`flex items-center gap-3 rounded-xl text-sm transition ${item.sub ? "py-2 pl-9 pr-3 text-[13px]" : "px-3 py-2.5 font-medium"} ${
                active ? "bg-white/10 font-semibold text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon className={`h-4.5 w-4.5 shrink-0 ${active ? "text-brand-yellow" : ""} ${item.sub ? "h-4 w-4" : ""}`} />
              <span className="flex-1">{item.label}</span>
              {locked && !item.sub && <Lock className="h-3.5 w-3.5 text-white/35" />}
              {item.soon && <span className="rounded-full bg-brand-yellow px-1.5 py-0.5 text-[10px] font-extrabold uppercase leading-none text-navy">Soon</span>}
            </Link>
            </div>
          );
        })}
        {state.role === "admin" && (
          <Link href="/admin" className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-semibold text-brand-yellow hover:bg-white/5">
            <ShieldCheck className="h-4.5 w-4.5" /> Admin Dashboard
          </Link>
        )}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white">
          <LogOut className="h-4.5 w-4.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <MemberProvider value={{ ...state, refresh: load }}>
      <div className="min-h-screen bg-light">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-navy-dark/50" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 animate-fade-up shadow-card">{sidebar}</aside>
          </div>
        )}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-navy-100/70 bg-white/90 px-4 backdrop-blur-md sm:px-6">
            <button className="rounded-lg p-2 text-navy lg:hidden" onClick={() => setOpen(true)} aria-label="Buka menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden text-sm text-slate-500 lg:block">Upgrade Your Skills, Upgrade Your Career.</div>
            <Link href="/dashboard/account" className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-sm font-semibold text-navy-dark">{name}</span>
                <span className="block text-xs text-slate-500">{state.role === "admin" ? "Administrator" : `${Object.values(state.access).filter(Boolean).length} dari 3 produk`}</span>
              </span>
              {state.profile?.avatar_url ? (
                <Image src={state.profile.avatar_url} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" unoptimized />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-xs font-bold text-brand-yellow">{initials(name)}</span>
              )}
            </Link>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
        </div>
      </div>
    </MemberProvider>
  );
}
