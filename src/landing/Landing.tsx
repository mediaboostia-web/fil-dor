import { Nav, Hero, Marquee, Probleme, Fonctionnalites, Flux, MobileBottomBar } from "./AboveFold";
import { WhatsAppSection, Caisse, Tarifs, Faq, Communaute, CtaFinal, Footer } from "./BelowFold";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#fdfbf7] text-[#10251d] font-body overflow-x-clip pb-16 md:pb-0">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Probleme />
        <Fonctionnalites />
        <Flux />
        <WhatsAppSection />
        <Caisse />
        <Tarifs />
        <Communaute />
        <Faq />
        <CtaFinal />
      </main>
      <Footer />
      <MobileBottomBar />
    </div>
  );
}
