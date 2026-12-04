import Link from "next/link";

/**
 * PLACEHOLDER LOGO. Ganti dengan logo asli Eduwikan:
 * simpan file di /public/logo.png lalu ganti <LogoMark /> dengan <Image src="/logo.png" ... />.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0D2D5C" />
      <path d="M14 26 32 17l18 9-18 9z" fill="#FFD32A" />
      <path d="M22 31v8c0 3 4.5 6 10 6s10-3 10-6v-8l-10 5z" fill="#fff" />
      <rect x="47.5" y="26" width="2.5" height="12" rx="1.25" fill="#FFD32A" />
    </svg>
  );
}

export function Logo({
  href = "/",
  light = false,
  className = "",
}: {
  href?: string;
  light?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${className}`} aria-label="Eduwikan Career">
      <LogoMark />
      <span className="leading-none">
        <span className={`block text-[15px] font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>
          EDUWIKAN
        </span>
        <span className="block text-[10px] font-bold tracking-[0.28em] text-brand-yellow-dark">
          {light ? <span className="text-brand-yellow">CAREER</span> : "CAREER"}
        </span>
      </span>
    </Link>
  );
}
