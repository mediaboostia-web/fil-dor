import { useState } from "react";
import Link from "next/link";
import {
  Scissors,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  MessageCircle,
  Clock,
  DollarSign,
  Receipt,
  Star,
  Check,
  Zap,
  Award,
  User,
  Building,
  TrendingUp,
  CreditCard,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

/* ================= WHATSAPP SECTION ================= */

export function WhatsAppSection() {
  return (
    <section id="whatsapp" className="relative bg-[#f6f1e4] py-20 md:py-28 overflow-hidden border-t border-[#ece4cf]">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Colonne Droite : Explication (Affichée en PREMIER sur mobile) */}
        <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#2e6b4f] text-xs font-bold">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Relances Automatisées WhatsApp</span>
          </div>

          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight leading-tight">
            La tenue est finie ?<br />
            <span className="text-[#2e6b4f]">Le client est prévenu en 1 seconde.</span>
          </h2>

          <p className="text-sm sm:text-base text-[#10251d]/75 leading-relaxed max-w-xl">
            Dès que le dernier coup de fer est passé, cliquez sur « Alerter ». Fil d'Or prépare le message avec le nom du client, le modèle et le solde restant exact. Zéro faute de frappe, zéro oubli.
          </p>

          <div className="space-y-3 pt-2">
            {[
              "Le montant restant à payer est rappelé automatiquement",
              "Le client arrive avec la monnaie exacte pour retirer sa tenue",
              "Un message de remerciement automatique renforce la fidélité",
            ].map((t) => (
              <div key={t} className="flex items-center gap-3 text-xs font-bold text-[#10251d]">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-[#2e6b4f] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Colonne Gauche : Téléphone Mockup Chat (Affiché en SECOND sur mobile) */}
        <div className="lg:col-span-5 flex justify-center order-2 lg:order-1">
          <div className="relative w-full max-w-[300px] rounded-[2.6rem] border-[8px] border-[#10251d] bg-[#efe7dd] shadow-2xl overflow-hidden aspect-[9/18]">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-[#10251d] rounded-full z-20" />

            {/* Header WhatsApp */}
            <div className="bg-[#122b21] text-white p-4 pt-7 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#f2b33d] text-[#163a2c] flex items-center justify-center font-bold text-xs">
                AD
              </div>
              <div className="leading-tight">
                <p className="font-bold text-xs">Awa Diallo</p>
                <p className="text-[10px] text-white/60">En ligne</p>
              </div>
              <MessageCircle className="w-4 h-4 ml-auto text-[#25D366]" />
            </div>

            {/* Contenu Chat */}
            <div className="p-4 space-y-3 text-xs">
              <p className="text-center text-[10px] text-[#10251d]/40 uppercase font-mono">Aujourd'hui</p>
              <div className="bg-[#d9fdd3] rounded-2xl rounded-tr-sm p-3.5 border border-[#ece4cf] shadow-sm text-[#10251d] space-y-1">
                <p className="font-bold text-[11px] text-[#122b21]">Atelier Fil d'Or</p>
                <p className="text-xs leading-relaxed">
                  Bonjour Awa 👋 Votre <strong>Boubou Bazin</strong> est <strong>PRÊT</strong> à l'atelier ! Reste à régler : <strong>35 000 FCFA</strong>. À très vite ✂️
                </p>
                <p className="text-[9px] text-[#10251d]/50 text-right font-mono">18:42 ✓✓</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 1. LA CAISSE (STYLE TABBED FEATURE SHOWCASE) ================= */

export function Caisse() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      id: "acomptes",
      name: "Acomptes Mobile Money",
      title: "Chaque acompte laisse une trace indélébile.",
      points: [
        {
          icon: DollarSign,
          color: "bg-emerald-50 text-emerald-700",
          titre: "Enregistrement en 10 secondes",
          desc: "Notez l'acompte perçu en espèces, Mobile Money ou carte bancaire dès la prise de commande.",
        },
        {
          icon: TrendingUp,
          color: "bg-amber-50 text-amber-700",
          titre: "Calcul automatique du reste à payer",
          desc: "Le solde dû est affiché en grand. Vous n'avez plus jamais besoin de recalculer de tête.",
        },
        {
          icon: Receipt,
          color: "bg-sky-50 text-[#163a2c]",
          titre: "Preuve écrite & reçu certifié",
          desc: "Remettez une facture claire au client. Fini les contestations le jour du retrait.",
        },
      ],
      image: "/Images%20pro.jpg",
    },
    {
      id: "factures",
      name: "Factures & Reçus A4",
      title: "Des factures certifiées à l'image de votre atelier.",
      points: [
        {
          icon: Receipt,
          color: "bg-sky-50 text-[#163a2c]",
          titre: "Impression A4 en 1 clic",
          desc: "Générez des factures officielles avec votre logo, adresse, téléphone et détails de confection.",
        },
        {
          icon: CheckCircle2,
          color: "bg-emerald-50 text-emerald-700",
          titre: "Mentions légales & acomptes déduits",
          desc: "Chaque montant payé et restant dû est affiché avec précision pour vos clients VIP.",
        },
        {
          icon: Smartphone,
          color: "bg-amber-50 text-amber-700",
          titre: "Envoi numérique WhatsApp",
          desc: "Partagez la facture en PDF ou texte directement sur le WhatsApp de votre client.",
        },
      ],
      image: "/Je%20suis%20votre%20mod%C3%A9liste.jpg",
    },
    {
      id: "tresorerie",
      name: "Suivi de Trésorerie",
      title: "Visualisez les entrées d'argent en temps réel.",
      points: [
        {
          icon: TrendingUp,
          color: "bg-emerald-50 text-emerald-700",
          titre: "Tableau de bord financier",
          desc: "Suivez le total des encaissements du mois et le montant des soldes restant à recouvrer.",
        },
        {
          icon: ShieldCheck,
          color: "bg-sky-50 text-[#163a2c]",
          titre: "Zéro fuite d'argent",
          desc: "Toutes les commandes sont comptabilisées : aucun vêtement ne sort sans être réglé.",
        },
        {
          icon: CreditCard,
          color: "bg-amber-50 text-amber-700",
          titre: "Multi-devises intégrées",
          desc: "Travaillez en FCFA, GNF, Euro, Dollar ou CAD selon la clientèle de votre atelier.",
        },
      ],
      image: "/African%20tailor%20happily%20standing%20in%20front%20of%20her%20sewing%20machine%20_%20Premium%20Photo.jpg",
    },
  ];

  const currentTab = tabs[activeTab];

  return (
    <section id="caisse" className="py-20 md:py-28 bg-[#fdfbf7] text-[#10251d]">
      <div className="mx-auto max-w-7xl px-4 md:px-8 space-y-12">
        {/* En-tête de section */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight">
            Chaque acompte laisse
            <br />
            <span className="text-[#2e6b4f]">une trace indélébile.</span>
          </h2>
          <p className="text-sm text-[#10251d]/70 max-w-md mx-auto leading-relaxed">
            Espèces, Mobile Money ou Carte Bancaire : gardez le contrôle total sur vos encaissements.
          </p>

          {/* Category Top Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(idx)}
                className={`py-2 px-4 rounded-full text-xs font-bold transition-all ${
                  activeTab === idx
                    ? "bg-[#163a2c] text-white shadow-md"
                    : "bg-white text-[#10251d]/70 hover:bg-[#ece4cf] border border-[#ece4cf]"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grand Bento Container avec Onglets Verticaux à Gauche & Contenu à Droite */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#ece4cf] shadow-sm grid lg:grid-cols-12 gap-8 items-center">
          {/* Colonne Gauche : Onglets Verticaux Stylisés */}
          <div className="lg:col-span-3 space-y-2">
            {tabs.map((tab, idx) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(idx)}
                className={`w-full text-left py-3.5 px-5 rounded-2xl text-xs font-bold transition-all flex items-center justify-between ${
                  activeTab === idx
                    ? "bg-[#e8f5ee] text-[#163a2c] shadow-sm border border-[#2e6b4f]/20 font-black"
                    : "text-[#10251d]/60 hover:bg-[#fdfbf7] hover:text-[#10251d]"
                }`}
              >
                <span>{tab.name}</span>
                {activeTab === idx && <div className="w-2 h-2 rounded-full bg-[#2e6b4f]" />}
              </button>
            ))}
          </div>

          {/* Colonne Centre : 3 Points Pédagogiques Clairs */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="font-extrabold text-xl text-[#10251d] leading-tight">
              {currentTab.title}
            </h3>

            <div className="space-y-4">
              {currentTab.points.map((pt, i) => {
                const Icon = pt.icon;
                return (
                  <div key={i} className="flex items-start gap-3.5">
                    <div className={`w-9 h-9 rounded-xl ${pt.color} flex items-center justify-center shrink-0 font-bold mt-0.5`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-[#10251d]">{pt.titre}</h4>
                      <p className="text-xs text-[#10251d]/70 leading-relaxed mt-0.5">{pt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-all shadow-sm active:scale-95"
              >
                <span>Ouvrir la Caisse Atelier</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#f2b33d]" />
              </Link>
            </div>
          </div>

          {/* Colonne Droite : Photo Réelle Contextuelle */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl overflow-hidden shadow-lg border border-[#ece4cf] aspect-[4/5] bg-[#163a2c] group">
              <img
                src={currentTab.image}
                alt={currentTab.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 2. SECTION PRICING ================= */

export function Tarifs() {
  return (
    <section id="tarifs" className="py-20 md:py-28 bg-[#f6f1e4] text-[#10251d] border-t border-[#ece4cf]">
      <div className="mx-auto max-w-6xl px-4 md:px-8 space-y-12">
        {/* En-tête Pricing */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight leading-tight">
            Petit investissement.
            <br />
            <span className="text-[#e4572e]">Sérénité absolue pour votre atelier.</span>
          </h2>

          {/* Barre de garanties */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#10251d]/70 pt-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Sans engagement
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-600" /> Prise en main en 2 min
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-sky-600" /> Mobile, Tablette & PC
            </span>
          </div>

          {/* Étoiles & Preuve Sociale */}
          <div className="flex items-center justify-center gap-2 pt-1 text-xs font-bold text-[#10251d]">
            <div className="flex items-center text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span>Approuvé par +500 tailleurs & couturières</span>
          </div>
        </div>

        {/* 3 Cartes de Tarifs */}
        <div className="grid md:grid-cols-3 gap-6 items-stretch pt-4">
          {/* 1. Offre Solo */}
          <div className="bg-white rounded-3xl p-7 border border-[#ece4cf] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#163a2c] transition-all">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-[#f6f1e4] text-[#163a2c] flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-[#10251d]">Solo</h3>
                <p className="text-xs text-[#10251d]/60">Pour les tailleurs indépendants</p>
              </div>

              <div className="pt-2">
                <p className="font-display font-black text-3xl text-[#10251d]">
                  5 000 F{" "}
                  <span className="line-through text-lg font-bold text-[#10251d]/30">10 000 F</span>
                </p>
                <p className="text-[11px] text-[#10251d]/50 mt-0.5">par mois • sans engagement</p>
              </div>

              <Link
                href="/login"
                className="w-full py-3 px-4 rounded-xl border-2 border-[#10251d] text-[#10251d] font-bold text-xs text-center hover:bg-[#10251d] hover:text-white transition-all block shadow-sm"
              >
                Démarrer en Solo
              </Link>

              <div className="space-y-2.5 pt-4 border-t border-[#ece4cf] text-xs">
                {[
                  "Fiches clients & mesures illimitées",
                  "1 appareil connecté",
                  "Calcul automatique des acomptes",
                  "Alertes commandes prêtes",
                  "Support email & WhatsApp standard",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-[#10251d]/80">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Offre Atelier Pro (CARTE CENTRALE SOMBRE DU DESIGN) */}
          <div className="bg-[#122b21] text-white rounded-3xl p-7 border-2 border-[#f2b33d] shadow-2xl flex flex-col justify-between space-y-6 relative overflow-hidden transform md:-translate-y-2">
            <div className="space-y-4">
              {/* Badge Orange/Or */}
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-[#f2b33d] text-[#163a2c] flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black tracking-wider uppercase bg-[#e4572e] text-white px-3 py-1 rounded-full shadow-sm">
                  LE PLUS CHOISI
                </span>
              </div>

              <div>
                <h3 className="font-extrabold text-xl text-white">Atelier Pro</h3>
                <p className="text-xs text-white/70">Pour les ateliers et couturiers actifs</p>
              </div>

              <div className="pt-2">
                <p className="font-display font-black text-4xl text-white">
                  15 000 F{" "}
                  <span className="line-through text-xl font-bold text-white/40">25 000 F</span>
                </p>
                <p className="text-[11px] text-[#f2b33d] mt-0.5 font-bold">par mois • rentabilisé dès le 1er acompte</p>
              </div>

              <Link
                href="/login"
                className="w-full py-3.5 px-4 rounded-xl bg-[#e4572e] text-white font-black text-xs text-center hover:bg-[#ff693b] transition-all block shadow-lg active:scale-95"
              >
                Choisir l'Offre Atelier Pro
              </Link>

              <div className="space-y-2.5 pt-4 border-t border-white/15 text-xs">
                {[
                  "Tout de l'offre Solo inclus",
                  "3 appareils connectés simultanément",
                  "Factures A4 certifiées & imprimables",
                  "Alertes de retards et délais en jours",
                  "Relances automatiques WhatsApp en 1 clic",
                  "Support prioritaire 7j/7",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-white/90 font-medium">
                    <Check className="w-3.5 h-3.5 text-[#f2b33d] shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Offre Maison de Couture */}
          <div className="bg-white rounded-3xl p-7 border border-[#ece4cf] shadow-sm flex flex-col justify-between space-y-6 hover:border-[#163a2c] transition-all">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-2xl bg-[#f6f1e4] text-[#163a2c] flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-[#10251d]">Maison de Couture</h3>
                <p className="text-xs text-[#10251d]/60">Pour les grandes maisons & équipes</p>
              </div>

              <div className="pt-2">
                <p className="font-display font-black text-3xl text-[#10251d]">
                  35 000 F{" "}
                  <span className="line-through text-lg font-bold text-[#10251d]/30">50 000 F</span>
                </p>
                <p className="text-[11px] text-[#10251d]/50 mt-0.5">par mois • sans engagement</p>
              </div>

              <Link
                href="/login"
                className="w-full py-3 px-4 rounded-xl border-2 border-[#10251d] text-[#10251d] font-bold text-xs text-center hover:bg-[#10251d] hover:text-white transition-all block shadow-sm"
              >
                Choisir Maison de Couture
              </Link>

              <div className="space-y-2.5 pt-4 border-t border-[#ece4cf] text-xs">
                {[
                  "Tout de l'offre Atelier Pro inclus",
                  "Appareils & utilisateurs illimités",
                  "Gestion multi-ateliers & boutiques",
                  "Export comptabilité Excel / CSV complet",
                  "Accompagnement et formation VIP dédiée",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-[#10251d]/80">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 3. FAQ AVEC COLLAGE D'IMAGES RÉELLES (STYLE CAPTURE FAQ) ================= */

const faqs = [
  {
    q: "Est-ce que ça marche sans connexion internet ?",
    r: "Oui. Vos commandes, mesures et acomptes restent toujours consultables dans votre atelier. L'envoi automatique du message WhatsApp s'effectue dès que votre téléphone capte la connexion.",
  },
  {
    q: "Comment fonctionne la relance automatique WhatsApp ?",
    r: "Un seul clic sur la commande : Fil d'Or écrit le message avec le nom du client, le modèle et le solde exact à régler, et l'ouvre directement sur son WhatsApp. Vous n'avez qu'à cliquer sur envoyer.",
  },
  {
    q: "Puis-je imprimer des factures officielles pour mes clients ?",
    r: "Absolument. Fil d'Or génère des factures et reçus A4 certifiés avec le logo, l'adresse, le téléphone et les mentions légales de votre atelier de couture.",
  },
  {
    q: "Ça fonctionne sur iPhone, Android et ordinateur ?",
    r: "Oui, sur tous les appareils : téléphones Android, iPhone, tablettes et ordinateurs, sans aucune installation lourde requise.",
  },
  {
    q: "Comment sont protégées les mesures de mes clients ?",
    r: "Toutes les mensurations corporelles sont sauvegardées et chiffrées sur des serveurs sécurisés. Vous ne perdrez plus jamais vos fiches même si vous changez de téléphone.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative bg-white py-24 md:py-32 overflow-hidden border-t border-[#ece4cf]">
      <div className="mx-auto max-w-7xl px-4 md:px-8 space-y-16">
        {/* En-tête FAQ */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#2e6b4f] bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-100">
            FAQs
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#10251d] tracking-tight">
            Questions fréquemment posées
          </h2>
        </div>

        {/* Grille Split 2 Colonnes : Collage Photos à Gauche & Accordéon à Droite */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Colonne Gauche : Collage de 3 Photos Réelles Étagées (Fidèle à la capture) */}
          <div className="lg:col-span-5 relative flex justify-center items-center min-h-[420px]">
            {/* Photo 1 : Arrière Gauche */}
            <div className="absolute top-4 left-0 w-44 sm:w-52 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-[#ece4cf] -rotate-6 transform hover:rotate-0 transition-transform duration-300">
              <img
                src="/La%20couture%20et%20la%20mode%20inclusive.jpg"
                alt="Atelier et stylisme"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Photo 2 : Arrière Droite */}
            <div className="absolute top-0 right-2 w-48 sm:w-56 aspect-square rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-[#163a2c] rotate-6 transform hover:rotate-0 transition-transform duration-300">
              <img
                src="/Construction%20of%20$11_07-mn%20garment%20factory%20begins%20in%20northern%20Ghana.jpg"
                alt="Équipe atelier de confection"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Photo 3 : Avant-Plan Central */}
            <div className="relative z-10 w-52 sm:w-60 aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#ece4cf] mt-24 transform hover:scale-105 transition-transform duration-300">
              <img
                src="/Image%20propre.jpg"
                alt="Couturières en concertation"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Colonne Droite : Accordéon Élégant avec Indicateurs Verts */}
          <div className="lg:col-span-7 space-y-4">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div
                  key={f.q}
                  className="border-b border-[#ece4cf] pb-4 transition-colors"
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-4 text-left py-2 group cursor-pointer"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-[#10251d] group-hover:text-[#163a2c] transition-colors">
                      {f.q}
                    </span>

                    {/* Carré Indicateur Vert (Style Capture) */}
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isOpen ? "bg-[#163a2c] text-white" : "bg-emerald-100 text-[#163a2c]"
                      }`}
                    >
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="pt-2 pr-8 text-xs text-[#10251d]/75 leading-relaxed animate-in fade-in">
                      {f.r}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= 4. COMMUNAUTÉ WHATSAPP (REPRODUCTION FIDÈLE CAPTURE) ================= */

export function Communaute() {
  return (
    <section id="communaute" className="py-20 md:py-28 bg-[#fdfbf7] text-[#10251d] border-t border-[#ece4cf]">
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="bg-[#fcfaf6] border border-[#ece4cf] rounded-[2.5rem] p-6 sm:p-12 shadow-xl relative overflow-hidden grid lg:grid-cols-12 gap-8 items-center">
          {/* Colonne Gauche : Titre + Puces ▲ + Descriptif */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-display font-light text-2xl sm:text-3xl text-[#10251d]/80 leading-tight">
                Rejoignez la
              </p>
              <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-[42px] text-[#122b21] tracking-tight leading-tight">
                Communauté WhatsApp Fil d'Or
              </h2>
            </div>

            {/* Puces avec ▲ exactement comme sur la capture */}
            <div className="space-y-3.5 pt-2 text-xs sm:text-sm font-bold text-[#10251d]">
              <div className="flex items-center gap-3">
                <span className="text-[#122b21] text-base leading-none">▲</span>
                <span>Posez vos questions et échangez des astuces de coupe</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#122b21] text-base leading-none">▲</span>
                <span>Partagez vos idées pour participer à l'avancement du projet</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#122b21] text-base leading-none">▲</span>
                <span>Envoyez vos captures d'écran et retours d'expérience</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[#122b21] text-base leading-none">▲</span>
                <span>Recevez de l'aide rapidement, un support dédié et des bonus exclusifs</span>
              </div>
            </div>

            {/* Bandeau Sombre Inférieur (Style Capture) */}
            <div className="pt-4">
              <div className="bg-[#122b21] text-white rounded-2xl sm:rounded-full py-3.5 px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                <p className="text-xs sm:text-[13px] text-white/90 text-center sm:text-left">
                  Échangez directement avec <strong>l'équipe Fil d'Or</strong> et les <strong>autres maîtres couturiers</strong>.
                </p>
                <a
                  href="https://wa.me/?text=Bonjour%20je%20souhaite%20rejoindre%20la%20communaut%C3%A9%20des%20couturiers%20Fil%20d'Or"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-[#25D366] text-[#122b21] font-black text-xs hover:bg-[#20bd5a] transition-all shrink-0 shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-[#122b21]" />
                  <span>Rejoindre le Groupe</span>
                </a>
              </div>
            </div>
          </div>

          {/* Colonne Droite : Photo Réelle Haute Fidélité */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-full max-w-[360px] aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white bg-[#ece4cf]">
              <img
                src="/Je%20suis%20votre%20mod%C3%A9liste.jpg"
                alt="Membre de la communauté de couturiers"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= CTA FINAL ================= */

export function CtaFinal() {
  return (
    <section className="py-20 md:py-28 bg-[#122b21] text-white text-center relative overflow-hidden">
      <div className="relative z-10 max-w-3xl mx-auto px-4 space-y-6">
        <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight leading-tight">
          Prêt à moderniser votre atelier dès aujourd'hui ?
        </h2>
        <p className="text-sm sm:text-base text-white/80 max-w-lg mx-auto">
          Rejoignez plus de 500 couturiers et tailleurs qui ne perdent plus aucune mesure ni aucun franc d'acompte.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2.5 py-4 px-8 rounded-full bg-[#f2b33d] text-[#163a2c] font-black text-sm hover:bg-[#ffd27a] transition-all shadow-xl active:scale-95"
          >
            <span>Démarrer Gratuitement</span>
            <ArrowRight className="w-4 h-4 text-[#163a2c]" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ================= FOOTER ================= */

export function Footer() {
  return (
    <footer className="bg-[#0c1f17] text-white py-12 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[#f2b33d] flex items-center justify-center text-[#163a2c] font-bold">
            <Scissors className="w-3.5 h-3.5 rotate-45" />
          </div>
          <span className="font-extrabold text-sm text-white">Fil d'Or</span>
          <span className="text-[11px] text-white/40">© 2026 Tous droits réservés.</span>
        </div>

        <p className="text-[11px] text-white/50">
          Chaque franc tracé • Chaque tenue livrée à l'heure.
        </p>
      </div>
    </footer>
  );
}
