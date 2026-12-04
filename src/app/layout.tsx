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
    default: "Eduwikan Career | Upgrade Your Skills, Upgrade Your Career",
    template: "%s | Eduwikan Career",
  },
  description:
    "Platform persiapan karier untuk mahasiswa, fresh graduate, dan job seekers: template CV ATS, cover letter, portfolio, 100+ pertanyaan interview, dan job application tracker.",
  keywords: [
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
    title: "Eduwikan Career",
    description: "Semua kebutuhan persiapan kerja dalam satu platform.",
    type: "website",
    locale: "id_ID",
    siteName: "Eduwikan Career",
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
