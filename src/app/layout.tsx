import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Eduwikan | Upgrade Your Skills, Upgrade Your Career",
    template: "%s | Eduwikan",
  },
  description:
    "Belajar Excel dari 0, template keuangan & bisnis, dan persiapan karier (CV ATS, interview, job tracker). Bahasa santai, harga masuk akal.",
  keywords: [
    "belajar Excel",
    "template laporan keuangan",
    "CV ATS",
    "template CV",
    "cover letter",
    "pertanyaan interview",
    "persiapan kerja",
    "fresh graduate",
    "job tracker",
    "Eduwikan",
  ],
  openGraph: {
    title: "Eduwikan",
    description: "Skill naik, karier ikut naik. Excel, Accounting, dan Career dalam satu akun.",
    type: "website",
    locale: "id_ID",
    siteName: "Eduwikan",
    images: [{ url: "/logo.png", width: 512, height: 512 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0D2D5C",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
