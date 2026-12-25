import { Navbar } from "@/components/landing/navbar";
import { AppPreview, Audience, FAQS, Faq, Features, FinalCta, Footer, Hero, HowItWorks, LearningPathSection, ProblemSolution, Products } from "@/components/landing/sections";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";
import type { Product } from "@/lib/types";

// harga produk diambil ulang tiap 1 menit
export const revalidate = 60;

async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { data } = await supabase.from("products").select("*").order("sort_order");
    return (data ?? []) as Product[];
  } catch {
    return [];
  }
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Eduwikan",
      slogan: "Upgrade Your Skills, Upgrade Your Career.",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <Hero />
        <Products products={products} />
        <ProblemSolution />
        <LearningPathSection products={products} />
        <Features />
        <AppPreview />
        <HowItWorks />
        <Audience />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
