import { useState } from "react";
import Link from "next/link";
import {
  Scissors,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  MessageCircle,
  Menu,
  X,
  Clock,
  DollarSign,
  Receipt,
  FileText,
  AlertCircle,
  PhoneCall,
  Check,
  Star,
  Sparkle,
  Sparkles,
} from "lucide-react";

/* ================= 1. NAVIGATION FLOATING PILL (STYLE CAPTURE) ================= */

const liens = [
  ["Fonctionnalités", "#fonctionnalites"],
  ["Comment ça marche", "#flux"],
  ["Tarifs", "#tarifs"],
  ["Communauté", "#communaute"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-4 inset-x-0 z-[70]">
      <div className="mx-auto max-w-4xl px-4">
        <div className="bg-white/95 backdrop-blur-md rounded-full px-5 py-2.5 shadow-xl border border-[#ece4cf] flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#163a2c] flex items-center justify-center text-[#f2b33d] shadow-sm group-hover:scale-105 transition-transform">
              <Scissors className="w-4 h-4 rotate-45" />
            </div>
            <span className="font-display font-black text-base tracking-tight text-[#10251d]">
              Fil d'Or
            </span>
          </Link>

          {/* 4 Liens Principaux Centrés */}
          <nav className="hidden md:flex items-center gap-7">
            {liens.map(([l, h]) => (
              <a
                key={h}
                href={h}
                className="text-xs font-semibold text-[#10251d]/75 hover:text-[#163a2c] transition-colors"
              >
                {l}
              </a>
            ))}
          </nav>

          {/* Bouton Se Connecter (Redirection /login) */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/login"
              className="py-2 px-5 rounded-full bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-all shadow-md active:scale-95 flex items-center gap-1.5"
            >
              <span>Se Connecter</span>
            </Link>
          </div>

          {/* Burger Mobile */}
          <button
            className="md:hidden p-1.5 rounded-full text-[#10251d] hover:bg-[#ece4cf]"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Menu Mobile Déroulant */}
        {open && (
          <div className="md:hidden mt-2 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#ece4cf] shadow-xl space-y-2 animate-in fade-in">
            {liens.map(([l, h]) => (
              <a
                key={h}
                href={h}
                onClick={() => setOpen(false)}
                className="block px-3 py-2 rounded-xl text-xs font-semibold text-[#10251d] hover:bg-[#ece4cf]"
              >
                {l}
              </a>
            ))}
            <div className="pt-2 border-t border-[#ece4cf] flex flex-col gap-2">
              <Link
                href="/login"
                className="w-full py-2.5 rounded-full bg-[#163a2c] text-white font-bold text-xs text-center shadow-md"
              >
                Se Connecter
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/* ================= 2. HERO SECTION CENTRÉE ================= */

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#fdfbf7] pt-24 pb-16 md:py-32">
      {/* Texture de fond subtile */}
      <div className="absolute inset-0 bg-[radial-gradient(#ece4cf_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />

      {/* CARTES FLOTTANTES CONTEXTUELLES EN PÉRIPHÉRIE */}
      <div className="absolute inset-0 max-w-7xl mx-auto pointer-events-none hidden xl:block">
        {/* Haut Gauche : Post-it Fiche Mesures */}
        <div className="absolute top-28 left-6 w-52 bg-[#fef9c3] p-4 rounded-2xl shadow-lg border border-amber-200/80 -rotate-6 transform hover:rotate-0 transition-transform">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 mx-auto mb-2 opacity-80" />
          <p className="font-mono text-[10px] font-bold uppercase text-amber-900/60 mb-1">
            Mme Diallo • Mesures
          </p>
          <p className="text-xs font-serif text-amber-950 leading-snug">
            Poitrine : 96 cm<br />
            Hanches : 108 cm<br />
            Longueur : 140 cm
          </p>
        </div>

        {/* Haut Droite : Rappel d'échéance */}
        <div className="absolute top-28 right-6 w-56 bg-white p-3.5 rounded-2xl shadow-xl border border-[#ece4cf] rotate-3 transform hover:rotate-0 transition-transform flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="font-bold text-xs text-[#10251d]">Livraison Demain</p>
            <p className="text-[11px] text-[#10251d]/60">Boubou Bazin • 15h00</p>
          </div>
        </div>

        {/* Bas Gauche : Commandes du Jour */}
        <div className="absolute bottom-16 left-8 w-60 bg-white p-4 rounded-2xl shadow-xl border border-[#ece4cf] -rotate-2 transform hover:rotate-0 transition-transform space-y-2">
          <div className="flex items-center justify-between pb-1.5 border-b border-[#ece4cf]">
            <span className="text-xs font-bold text-[#10251d]">Atelier du Jour</span>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
              3 tenues
            </span>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#10251d]/80 font-medium">Robe Soie</span>
              <span className="font-bold text-emerald-700">Prête ✓</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#10251d]/80 font-medium">Costume 2P</span>
              <span className="font-bold text-amber-600">Coupe</span>
            </div>
          </div>
        </div>

        {/* Bas Droite : Bulle WhatsApp */}
        <div className="absolute bottom-16 right-8 w-64 bg-[#25D366] text-white p-3.5 rounded-2xl shadow-xl rotate-2 transform hover:rotate-0 transition-transform flex items-start gap-2.5">
          <MessageCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-tight text-left">
            <p className="font-bold">WhatsApp Client</p>
            <p className="opacity-90 mt-0.5">« Bonjour, votre commande est prête à l'atelier ! »</p>
          </div>
        </div>
      </div>

      {/* CONTENU CENTRAL : TITRE, DESCRIPTION ULTRA-COURTE & CTA */}
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center space-y-6">
        {/* Monogramme Centré Élégant */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white shadow-xl border border-[#ece4cf] text-[#163a2c] mb-2 transform hover:scale-105 transition-transform">
          <Scissors className="w-7 h-7 rotate-45 text-[#163a2c]" />
        </div>

        {/* Titre Centré Haut de Gamme en 2 Tons */}
        <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-[62px] tracking-tight leading-[1.08] text-[#10251d]">
          Mesurer, coudre et encaisser.
          <br />
          <span className="text-[#10251d]/40 font-bold">
            Tout au même endroit.
          </span>
        </h1>

        {/* Description Courte & Directe */}
        <p className="text-sm sm:text-base text-[#10251d]/70 max-w-lg mx-auto font-normal leading-relaxed">
          Gérez facilement votre atelier de couture et ne perdez plus jamais une mesure ni un acompte.
        </p>

        {/* Bouton CTA Unique Centré */}
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2.5 py-3.5 px-8 rounded-xl bg-[#163a2c] text-white font-bold text-xs sm:text-sm hover:bg-[#1f4a38] transition-all shadow-md active:scale-95 group"
          >
            <span>Commencer Gratuitement</span>
            <ArrowRight className="w-4 h-4 text-[#f2b33d] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ================= MARQUEE PAYS & DRAPEAUX (DÉFILEMENT INFINI) ================= */

const paysAfrique = [
  { pays: "Sénégal", ville: "Dakar", drapeau: "🇸🇳" },
  { pays: "Côte d'Ivoire", ville: "Abidjan", drapeau: "🇨🇮" },
  { pays: "Mali", ville: "Bamako", drapeau: "🇲🇱" },
  { pays: "Cameroun", ville: "Douala", drapeau: "🇨🇲" },
  { pays: "Burkina Faso", ville: "Ouagadougou", drapeau: "🇧🇫" },
  { pays: "Togo", ville: "Lomé", drapeau: "🇹🇬" },
  { pays: "Bénin", ville: "Cotonou", drapeau: "🇧🇯" },
  { pays: "RD Congo", ville: "Kinshasa", drapeau: "🇨🇩" },
  { pays: "Gabon", ville: "Libreville", drapeau: "🇬🇦" },
  { pays: "Guinée", ville: "Conakry", drapeau: "🇬🇳" },
  { pays: "Niger", ville: "Niamey", drapeau: "🇳🇪" },
  { pays: "Congo", ville: "Brazzaville", drapeau: "🇨🇬" },
];

export function Marquee() {
  return (
    <div className="bg-[#f2b33d] text-[#163a2c] border-y border-[#163a2c]/20 overflow-hidden py-3 select-none">
      <div className="flex animate-marquee gap-8 font-display font-black text-xs uppercase tracking-wider whitespace-nowrap">
        {[...paysAfrique, ...paysAfrique, ...paysAfrique].map((item, i) => (
          <span key={i} className="flex items-center gap-3">
            <span className="text-base leading-none drop-shadow-sm">{item.drapeau}</span>
            <span>{item.pays}</span>
            <span className="opacity-60 text-[10px]">({item.ville})</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#163a2c]/30 inline-block ml-4" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================= 3. LES 4 SOLUTIONS CLEFS + SHOWCASE SMARTPHONE CENTRAL ================= */

export function Probleme() {
  return (
    <section id="solutions" className="py-20 md:py-28 bg-[#fdfbf7] text-[#10251d]">
      <div className="mx-auto max-w-7xl px-4 md:px-8 space-y-16">
        {/* En-tête de section centré */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight">
            Tout ce dont vous avez besoin.
            <br />
            <span className="text-[#10251d]/40 font-bold">Rien de superflu.</span>
          </h2>
          <p className="text-sm text-[#10251d]/70 max-w-md mx-auto leading-relaxed">
            Conçu spécialement pour la simplicité et la sérénité des maîtres tailleurs et couturières.
          </p>
        </div>

        {/* Grille 3 Colonnes avec Smartphone Net & Réel au Centre */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Colonne Gauche (2 cartes) */}
          <div className="space-y-6">
            {/* 1. Carnets de Mesures Perdus */}
            <div className="bg-white p-7 rounded-2xl border border-[#ece4cf] shadow-sm hover:border-[#163a2c] hover:shadow-md transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                <Scissors className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#10251d]">
                  Mesures Clients Introuvables
                </h3>
                <p className="text-xs text-[#10251d]/70 leading-relaxed mt-1">
                  Retrouvez les mensurations de chaque client en 1 seconde par son nom ou son numéro. Fini les carnets déchirés et les pages tachées.
                </p>
              </div>
              <span className="text-xs font-bold text-[#163a2c] flex items-center gap-1">
                Fiches sauvegardées à vie <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 2. Litiges d'Acomptes */}
            <div className="bg-white p-7 rounded-2xl border border-[#ece4cf] shadow-sm hover:border-[#163a2c] hover:shadow-md transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#10251d]">
                  Disputes sur les Acomptes
                </h3>
                <p className="text-xs text-[#10251d]/70 leading-relaxed mt-1">
                  Chaque acompte versé en espèces ou Mobile Money est tracé avec le solde exact restant. Zéro contestation à la livraison.
                </p>
              </div>
              <span className="text-xs font-bold text-[#163a2c] flex items-center gap-1">
                Reçus clairs et indiscutables <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Colonne Centre : Showcase Smartphone Épuré */}
          <div className="flex justify-center">
            <div className="relative w-full max-w-[280px] sm:max-w-[300px] rounded-[2.8rem] border-[8px] border-[#10251d] bg-white shadow-2xl overflow-hidden aspect-[9/18]">
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-[#10251d] rounded-full z-20" />

              {/* Photo Nette & Interface Épurée */}
              <div className="relative w-full h-full bg-[#163a2c] text-white flex flex-col justify-between p-5 pt-8 overflow-hidden">
                <img
                  src="/Je%20suis%20votre%20mod%C3%A9liste.jpg"
                  alt="Modéliste et Atelier de Couture"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10251d]/90 via-transparent to-black/30" />

                {/* Top Info Phone */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider bg-black/40 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/20">
                    Fil d'Or Pro
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>

                {/* Bottom Card Inside Phone */}
                <div className="relative z-10 bg-white/90 backdrop-blur-md rounded-2xl p-3.5 border border-white/40 space-y-1.5 text-xs text-[#10251d] shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-[#10251d]">Awa Diallo</span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded">
                      Prête ✓
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#10251d]/70 font-semibold">
                    <span>Boubou Bazin</span>
                    <span className="font-mono font-bold text-[#163a2c]">Reste : 35 000 F</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne Droite (2 cartes) */}
          <div className="space-y-6">
            {/* 3. Retards & Échéances */}
            <div className="bg-white p-7 rounded-2xl border border-[#ece4cf] shadow-sm hover:border-[#163a2c] hover:shadow-md transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#10251d]">
                  Retards & Échéances Oubliées
                </h3>
                <p className="text-xs text-[#10251d]/70 leading-relaxed mt-1">
                  Un compte à rebours précis en jours vous prévient à l'avance. Vous savez toujours quelle tenue couper en priorité pour la fête.
                </p>
              </div>
              <span className="text-xs font-bold text-[#163a2c] flex items-center gap-1">
                Zéro surprise la veille <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* 4. Appels & Relances */}
            <div className="bg-white p-7 rounded-2xl border border-[#ece4cf] shadow-sm hover:border-[#163a2c] hover:shadow-md transition-all space-y-4">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#25D366] flex items-center justify-center font-bold">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#10251d]">
                  Appels Incessants des Clients
                </h3>
                <p className="text-xs text-[#10251d]/70 leading-relaxed mt-1">
                  Prévenez le client d'un seul clic sur WhatsApp dès que son habit est prêt. Plus besoin d'interrompre vos ciseaux pour répondre.
                </p>
              </div>
              <span className="text-xs font-bold text-[#163a2c] flex items-center gap-1">
                Notification WhatsApp en 1 clic <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 4. SECTION FONCTIONNALITÉS (REPRODUCTION FIDÈLE CAPTURE 2) ================= */

export function Fonctionnalites() {
  const fonctionnalites = [
    {
      icon: Scissors,
      color: "bg-amber-50 text-amber-700",
      titre: "Fiches & Mesures",
      desc: "Enregistrez toutes les mensurations corporelles en 30s. Accessibles à vie sans jamais chercher.",
    },
    {
      icon: MessageCircle,
      color: "bg-emerald-50 text-[#2e6b4f]",
      titre: "Relances WhatsApp",
      desc: "Alerte automatique du client dès que sa tenue est prête avec le solde exact restant dû.",
    },
    {
      icon: Clock,
      color: "bg-rose-50 text-rose-700",
      titre: "Planning de Coupe",
      desc: "Suivez chaque confection en direct de la coupe à l'assemblage pour livrer toujours à l'heure.",
    },
    {
      icon: Receipt,
      color: "bg-sky-50 text-[#163a2c]",
      titre: "Facturation & Caisse",
      desc: "Enregistrez les acomptes en espèces ou Mobile Money et imprimez des factures A4 certifiées.",
    },
  ];

  return (
    <section id="fonctionnalites" className="py-20 md:py-28 bg-[#fdfbf7] border-t border-[#ece4cf]">
      <div className="mx-auto max-w-7xl px-4 md:px-8 space-y-12">
        {/* BANDEAU SUPÉRIEUR SPLIT BENTO (FIDÈLE À LA CAPTURE) */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#ece4cf] shadow-sm grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Colonne Gauche : Visuel Interactif Réel */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-2xl overflow-hidden shadow-lg border border-[#ece4cf] aspect-[4/3] bg-[#163a2c] group">
              <img
                src="/t%C3%A9l%C3%A9chargement%20(18).jpg"
                alt="Confection Haute Couture à l'Atelier"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-[#10251d] shadow-sm">
                Avant : Carnets ➔ Maintenant : Fil d'Or
              </div>
            </div>
          </div>

          {/* Colonne Droite : Titre, Explication & CTA */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              <span>Atelier Connecté 2.0</span>
            </div>

            <h2 className="font-display font-black text-3xl sm:text-4xl text-[#10251d] tracking-tight leading-tight">
              Une façon plus intelligente de diriger votre atelier.
            </h2>

            <p className="text-sm sm:text-base text-[#10251d]/70 leading-relaxed max-w-xl">
              La haute couture africaine est un art de précision. Fil d'Or vous donne les outils modernes pour éliminer les retards, sécuriser votre caisse et émerveiller vos clients.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className="py-3 px-6 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-all shadow-md active:scale-95"
              >
                Essayer Gratuitement 14 Jours
              </Link>
              <Link
                href="#flux"
                className="py-3 px-5 rounded-xl border border-[#ece4cf] text-[#10251d] font-bold text-xs hover:bg-[#f6f1e4] transition-all"
              >
                En Savoir Plus
              </Link>
            </div>

            {/* Note & Preuve Sociale */}
            <div className="flex items-center gap-2 pt-2 text-xs font-bold text-[#10251d]">
              <div className="flex items-center text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-[#10251d]/70">• +500 Ateliers connectés en Afrique</span>
            </div>
          </div>
        </div>

        {/* 4 CARTES DE FONCTIONNALITÉS EN LIGNE (FIDÈLE À LA CAPTURE) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {fonctionnalites.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-white p-6 rounded-2xl border border-[#ece4cf] shadow-sm hover:border-[#163a2c] hover:shadow-md transition-all space-y-3"
              >
                <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center font-bold`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-base text-[#10251d]">{f.titre}</h3>
                <p className="text-xs text-[#10251d]/70 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================= 5. LE FLUX : PROCESSUS 3 ÉTAPES ================= */

export function Flux() {
  const etapes = [
    {
      num: "1",
      titre: "Prise de Commande & Mesures",
      desc: "Enregistrez le client, ses mensurations précises et son acompte en 30 secondes chrono.",
    },
    {
      num: "2",
      titre: "Suivi sur la Table de Coupe",
      desc: "Visualisez l'avancement de chaque confection pour livrer toujours à l'heure sans stress.",
    },
    {
      num: "3",
      titre: "Alerte WhatsApp & Facture A4",
      desc: "Prévenez le client d'un clic dès que l'habit est prêt et remettez une facture certifiée.",
    },
  ];

  return (
    <section id="flux" className="py-20 md:py-32 bg-white text-[#10251d] overflow-hidden relative border-t border-[#ece4cf]">
      {/* Anneau Décoratif Concentrique à Droite */}
      <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-emerald-200/60 pointer-events-none hidden lg:block">
        <div className="absolute top-12 left-6 w-4 h-4 rounded-full bg-emerald-400" />
        <div className="absolute bottom-16 left-12 w-10 h-10 rounded-full bg-[#163a2c] shadow-lg shadow-emerald-900/30" />
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* COLONNE TITRE & DESCRIPTION (EN PREMIER SUR MOBILE ET À DROITE SUR DESKTOP) */}
          <div className="lg:col-span-6 space-y-7 relative z-10 order-1 lg:order-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-[2px] bg-[#2e6b4f]" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#2e6b4f]">
                Processus Simple & Intuitif
              </span>
            </div>

            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight leading-[1.12]">
              Simple à utiliser.
              <br />
              <span className="text-[#2e6b4f]">Indispensable à votre atelier.</span>
            </h2>

            <p className="text-sm sm:text-base text-[#10251d]/70 leading-relaxed max-w-xl">
              De la prise de mesure jusqu'à la remise du vêtement repassé, Fil d'Or s'adapte au rythme naturel de votre atelier sans changer vos habitudes de coupe et de couture.
            </p>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#ece4cf]">
              <div>
                <p className="font-display font-black text-2xl sm:text-3xl text-[#163a2c]">
                  30 s
                </p>
                <p className="text-[11px] text-[#10251d]/60 mt-0.5 font-medium">
                  Prise de commande
                </p>
              </div>

              <div>
                <p className="font-display font-black text-2xl sm:text-3xl text-[#2e6b4f]">
                  0 F
                </p>
                <p className="text-[11px] text-[#10251d]/60 mt-0.5 font-medium">
                  Acompte perdu
                </p>
              </div>

              <div>
                <p className="font-display font-black text-2xl sm:text-3xl text-[#d89b2f]">
                  1 clic
                </p>
                <p className="text-[11px] text-[#10251d]/60 mt-0.5 font-medium">
                  Alerte WhatsApp
                </p>
              </div>
            </div>
          </div>

          {/* COLONNE CARTES FLOTTANTES (EN SECOND SUR MOBILE ET À GAUCHE SUR DESKTOP) */}
          <div className="lg:col-span-6 relative flex justify-center items-center order-2 lg:order-1">
            <div className="w-[340px] sm:w-[440px] h-[340px] sm:h-[440px] rounded-full bg-[#e8f5ee] absolute -left-10 sm:-left-6 pointer-events-none" />

            <div className="relative z-10 w-full max-w-md space-y-5 sm:space-y-6 py-4">
              {etapes.map((e, i) => (
                <div
                  key={e.num}
                  className={`relative bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-[#ece4cf] transition-all hover:scale-[1.02] duration-300 ${
                    i === 1 ? "sm:translate-x-8" : i === 2 ? "sm:translate-x-4" : ""
                  }`}
                >
                  <span className="font-display font-black text-2xl text-[#10251d]/30 block -mt-1 mb-1">
                    {e.num}
                  </span>

                  <h3 className="font-extrabold text-sm sm:text-base text-[#10251d] mb-1">
                    {e.titre}
                  </h3>
                  <p className="text-xs text-[#10251d]/65 leading-relaxed">
                    {e.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 6. BARRE DE NAVIGATION INFÉRIEURE MOBILE ================= */

export function MobileBottomBar() {
  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-[80]">
      <div className="bg-[#122b21]/95 backdrop-blur-xl border border-white/15 rounded-full py-2 px-4 flex items-center justify-around text-white shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
        <a
          href="#"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/70 hover:text-white"
        >
          <Scissors className="w-4 h-4 rotate-45 text-[#f2b33d]" />
          <span>Accueil</span>
        </a>

        <a
          href="#fonctionnalites"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/70 hover:text-white"
        >
          <Clock className="w-4 h-4" />
          <span>Fonctions</span>
        </a>

        <a
          href="#tarifs"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/70 hover:text-white"
        >
          <DollarSign className="w-4 h-4" />
          <span>Tarifs</span>
        </a>

        <a
          href="#communaute"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-white/70 hover:text-white"
        >
          <MessageCircle className="w-4 h-4 text-[#25D366]" />
          <span>WhatsApp</span>
        </a>

        <Link
          href="/login"
          className="py-1.5 px-3 rounded-full bg-[#f2b33d] text-[#163a2c] font-black text-[10px] shadow-sm flex items-center gap-1 active:scale-95"
        >
          <span>Connexion</span>
        </Link>
      </div>
    </div>
  );
}
