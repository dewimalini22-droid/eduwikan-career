"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";

const NAV = [
  { href: "#beranda", label: "Beranda" },
  { href: "#produk", label: "Produk" },
  { href: "#peta-belajar", label: "Peta Belajar" },
  { href: "#materi", label: "Fitur" },
  { href: "#tentang", label: "Tentang Kami" },
  { href: "#faq", label: "FAQ" },
];

/** Navbar mengambang (pill). Transparan di atas hero navy, putih saat di-scroll. */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        className={`mx-auto flex h-[64px] max-w-7xl items-center justify-between rounded-full pl-4 pr-2 transition-all duration-300 sm:pl-5 ${
          solid ? "bg-white/95 shadow-card ring-1 ring-navy-100 backdrop-blur-md" : "bg-white/[0.06] ring-1 ring-white/15 backdrop-blur-sm"
        }`}
      >
        <Logo light={!solid} />
        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${solid ? "text-slate-600 hover:bg-light hover:text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-1.5 lg:flex">
          <Link href="/login" className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${solid ? "text-navy hover:bg-light" : "text-white hover:bg-white/10"}`}>
            Login
          </Link>
          <Link href="/register" className="rounded-full bg-brand-yellow px-5 py-2.5 text-sm font-bold text-navy-dark transition hover:bg-brand-yellow-dark">
            Mulai Sekarang
          </Link>
        </div>
        <button
          className={`flex h-11 w-11 items-center justify-center rounded-full lg:hidden ${solid ? "text-navy" : "text-white"}`}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-7xl animate-fade-up rounded-3xl bg-white p-4 shadow-card ring-1 ring-navy-100 lg:hidden">
          <ul className="space-y-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-[15px] font-semibold text-navy-dark hover:bg-light">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/login" className="flex h-12 items-center justify-center rounded-2xl border border-navy-100 font-semibold text-navy">
              Login
            </Link>
            <Link href="/register" className="flex h-12 items-center justify-center rounded-2xl bg-brand-yellow font-bold text-navy-dark">
              Mulai Sekarang
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
