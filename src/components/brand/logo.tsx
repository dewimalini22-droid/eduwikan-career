import Image from "next/image";
import Link from "next/link";

/** Logo resmi Eduwikan (public/logo.png). */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return <Image src="/logo.png" alt="" width={512} height={512} className={`${className} shrink-0`} priority />;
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
          EDU<span className="text-brand-yellow-dark">{light ? <span className="text-brand-yellow">WIKAN</span> : "WIKAN"}</span>
        </span>
        <span className={`mt-0.5 block text-[10px] font-bold tracking-[0.3em] ${light ? "text-white/70" : "text-navy/60"}`}>CAREER</span>
      </span>
    </Link>
  );
}
