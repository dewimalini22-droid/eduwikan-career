import { Navbar } from "@/components/landing/navbar";
import { AppPreview, Audience, FAQS, Faq, Features, FinalCta, Footer, Hero, HowItWorks, ProblemSolution } from "@/components/landing/sections";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Eduwikan Career",
      slogan: "Upgrade Your Skills, Upgrade Your Career.",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <Hero />
        <ProblemSolution />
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
