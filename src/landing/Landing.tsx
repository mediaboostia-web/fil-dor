import { Nav, Hero, Marquee, Probleme, Flux } from "./AboveFold";
import { WhatsAppSection, Caisse, Avis, Tarifs, Faq, CtaFinal, Footer } from "./BelowFold";

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper text-ink font-body overflow-x-clip">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Probleme />
        <Flux />
        <WhatsAppSection />
        <Caisse />
        <Avis />
        <Tarifs />
        <Faq />
        <CtaFinal />
      </main>
      <Footer />
    </div>
  );
}
