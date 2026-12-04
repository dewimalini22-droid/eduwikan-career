import { CheckCircle2 } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { SetupNotice } from "@/components/auth/setup-notice";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-yellow/15 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/5" />
        <Logo light className="relative" />
        <div className="relative max-w-md">
          <LogoMark className="mb-8 h-28 w-28 drop-shadow-xl" />
          <h2 className="text-3xl font-extrabold leading-tight">
            Upgrade Your Skills, <span className="text-brand-yellow">Upgrade Your Career.</span>
          </h2>
          <ul className="mt-8 space-y-4 text-white/85">
            {["Template CV ATS, cover letter, dan portfolio", "100+ pertanyaan interview dengan contoh jawaban", "Job tracker dan checklist persiapan karier"].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-yellow" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">© Eduwikan Career</p>
      </aside>
      <main className="flex flex-col bg-white px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <SetupNotice />
          {children}
        </div>
      </main>
    </div>
  );
}
