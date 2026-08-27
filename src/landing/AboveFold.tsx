import { useState } from "react";
import { Btn, LinkBtn, Kicker, Reveal, TapeRule, WaxEye } from "../components/ui";
import {
  IconNeedle,
  IconScissors,
  IconCamera,
  IconTape,
  IconWhatsApp,
  IconFranc,
  IconBell,
  IconArrow,
  IconAlert,
  IconCheck,
  IconEye,
  IconFabric,
  IconSpark,
  IconMenu,
  IconX,
  IconChevron,
} from "../lib/icons";
import { IMG, fmtF } from "../lib/store";

/* ================= NAV ================= */

const liens = [
  ["Le problème", "#probleme"],
  ["Le flux", "#flux"],
  ["WhatsApp", "#whatsapp"],
  ["La caisse", "#caisse"],
  ["Avis", "#avis"],
  ["Tarifs", "#tarifs"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 inset-x-0 z-[70]">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-ink/10 bg-paper/90 backdrop-blur-md px-4 py-2.5 shadow-lg shadow-ink/5">
          <a href="#/" className="flex items-center gap-2.5 group">
            <span className="grid place-items-center size-9 rounded-xl bg-pine text-goldbright group-hover:rotate-12 transition-transform duration-300">
              <IconNeedle size={20} />
            </span>
            <span className="font-display font-extrabold text-lg tracking-tight leading-none">
              Fil d'Or
              <span className="block font-mono text-[9px] font-normal tracking-[0.22em] text-ink/50 uppercase">
                L'atelier connecté
              </span>
            </span>
          </a>
          <nav className="hidden lg:flex items-center gap-1">
            {liens.map(([l, h]) => (
              <a
                key={h}
                href={h}
                className="px-3 py-2 text-sm font-semibold text-ink/70 hover:text-ink rounded-lg hover:bg-ink/5 transition-colors"
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <LinkBtn href="#/app" className="!px-4 !py-2 text-[13px]">
              Ouvrir l'app
              <IconArrow size={15} />
            </LinkBtn>
            <button
              className="lg:hidden grid place-items-center size-9 rounded-lg hover:bg-ink/5"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              {open ? <IconX size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden mt-2 rounded-2xl border border-ink/10 bg-paper/95 backdrop-blur-md p-3 shadow-xl animate-fade">
            {liens.map(([l, h]) => (
              <a
                key={h}
                href={h}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl font-semibold hover:bg-ink/5"
              >
                {l}
                <IconChevron size={14} className="text-ink/40" />
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

/* ================= HERO ================= */

function FicheHero() {
  return (
    <div className="relative" style={{ "--rot": "2.5deg" } as React.CSSProperties}>
      {/* photo tissu derrière */}
      <div className="absolute -top-8 -right-4 md:-right-10 w-40 md:w-52 rotate-[8deg] rounded-xl overflow-hidden border-4 border-card shadow-xl shadow-ink/25">
        <img src={IMG.wax1} alt="Tissu wax" className="w-full h-32 md:h-40 object-cover animate-kenburns" />
      </div>

      {/* la fiche */}
      <div className="animate-floaty relative bg-card rounded-2xl border border-ink/10 shadow-2xl shadow-ink/20 w-full max-w-sm mx-auto rotate-[2.5deg] hover:rotate-0 transition-transform duration-500">
        <div className="flex items-center justify-between px-5 pt-5">
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-ink/50">FICHE DE COMMANDE</p>
          <span className="font-mono text-xs font-bold text-flame">CMD-1042</span>
        </div>
        <div className="px-5 pt-2">
          <h3 className="font-display font-extrabold text-2xl leading-tight">Awa Diallo</h3>
          <p className="text-sm text-ink/60">Boubou brodé bazin · 3 pièces</p>
        </div>
        <div className="flex gap-3 px-5 pt-4">
          <img src={IMG.wax2} alt="Bazin indigo" className="w-20 h-20 object-cover rounded-lg border border-ink/10" />
          <div className="flex-1 text-[13px]">
            {[
              ["Poitrine", "96 cm"],
              ["Épaules", "42 cm"],
              ["Longueur", "135 cm"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-dashed border-ink/15 py-1">
                <span className="text-ink/55">{k}</span>
                <span className="font-mono font-bold">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-5 mt-4 stitched" />
        <div className="flex items-end justify-between px-5 py-4">
          <div className="text-[13px] space-y-0.5">
            <p className="text-ink/55">
              Acompte <span className="font-mono font-bold text-fern">50 000 F</span>
            </p>
            <p className="text-ink/55">
              Reste <span className="font-mono font-bold text-flame">35 000 F</span>
            </p>
          </div>
          <span
            className="animate-stamp font-display font-extrabold text-flame border-[3px] border-flame rounded-lg px-3 py-1 text-lg uppercase tracking-wider"
            style={{ animationDelay: "0.9s" }}
          >
            Prête
          </span>
        </div>

        {/* bulle WhatsApp */}
        <div
          className="animate-rise absolute -left-4 md:-left-16 bottom-16 w-56 md:w-64 bg-waout rounded-2xl rounded-bl-md border border-ink/10 shadow-xl shadow-ink/15 p-3 rotate-[-3deg]"
          style={{ animationDelay: "1.4s" }}
        >
          <div className="flex items-center gap-1.5 text-wa mb-1">
            <IconWhatsApp size={14} />
            <span className="font-mono text-[10px] font-bold tracking-wider uppercase">WhatsApp · à l'instant</span>
          </div>
          <p className="text-[13px] leading-snug text-ink/85">
            Bonjour Awa 🎉 Votre boubou brodé est <b>prêt</b> ! Reste à payer : <b>35 000 F</b>. À très vite à l'atelier ✂️
          </p>
          <p className="text-right font-mono text-[10px] text-ink/40 mt-1">
            18:42 <span className="text-wa font-bold">✓✓</span>
          </p>
        </div>

        {/* chip acompte */}
        <div
          className="animate-rise absolute -top-5 left-2 md:-left-8 flex items-center gap-2 bg-pine text-paper rounded-xl px-3 py-2 shadow-lg shadow-ink/25 text-xs font-bold rotate-[-2deg]"
          style={{ animationDelay: "1.8s" }}
        >
          <span className="grid place-items-center size-6 rounded-full bg-goldbright text-ink">
            <IconFranc size={13} />
          </span>
          Acompte encaissé · Mobile Money
        </div>
      </div>

      {/* chip preuve tissu */}
      <div
        className="animate-rise absolute -bottom-6 right-2 md:-right-6 flex items-center gap-2 bg-card border border-ink/10 rounded-xl px-3 py-2 shadow-xl shadow-ink/15 text-xs font-bold rotate-[2deg]"
        style={{ animationDelay: "2.1s" }}
      >
        <span className="grid place-items-center size-6 rounded-full bg-flame text-paper">
          <IconCamera size={13} />
        </span>
        Preuve tissu datée
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden dotgrid pt-28 md:pt-36 pb-14 md:pb-20">
      <WaxEye className="absolute -top-16 -left-16 w-64 opacity-[0.13] animate-spin-slow" color="var(--color-flame)" />
      <WaxEye className="absolute top-40 -right-20 w-80 opacity-[0.1] animate-spin-slow" color="var(--color-fern)" />

      <div className="mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-[1.1fr_0.9fr] gap-14 lg:gap-8 items-center">
        <div className="relative z-10">
          <Reveal>
            <p className="font-mono text-xs font-bold tracking-[0.25em] uppercase text-fern flex items-center gap-2">
              <IconScissors size={16} className="text-flame" />
              Pour tailleurs &amp; couturières · Dakar → Kinshasa
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.7rem,6.2vw,5rem)] mt-5">
              Chaque tissu
              <br />
              photographié.
              <br />
              Chaque{" "}
              <span className="relative inline-block text-fern">
                franc
                <svg viewBox="0 0 120 14" className="absolute -bottom-1 left-0 w-full" fill="none" aria-hidden>
                  <path d="M3 10C30 3 90 3 117 8" stroke="var(--color-goldbright)" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>{" "}
              tracé.
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-lg text-ink/70 leading-relaxed">
              Fil d'Or gère vos commandes de A à Z : <b className="text-ink">acomptes</b>, <b className="text-ink">mesures</b>,{" "}
              <b className="text-ink">photos du tissu</b> — et dès que la tenue est prête,{" "}
              <b className="text-ink">un message WhatsApp part tout seul</b> au client.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkBtn href="#/app" className="!px-7 !py-4 text-base">
                Ouvrir mon atelier — gratuit
                <IconArrow size={18} />
              </LinkBtn>
              <LinkBtn href="#flux" variant="outline" className="!px-6 !py-4 text-base">
                Voir le flux
              </LinkBtn>
            </div>
          </Reveal>
          <Reveal delay={320}>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-ink/55">
              <span className="flex items-center gap-1.5">
                <IconCheck size={14} className="text-fern" /> Sans installation
              </span>
              <span className="flex items-center gap-1.5">
                <IconCheck size={14} className="text-fern" /> Marche sur tout téléphone
              </span>
              <span className="flex items-center gap-1.5">
                <IconCheck size={14} className="text-fern" /> 100 % en français
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative z-10 lg:pl-6 pt-6 lg:pt-0">
          <FicheHero />
        </Reveal>
      </div>

      {/* stats atelier */}
      <div className="mx-auto max-w-7xl px-4 md:px-8 mt-16 md:mt-20">
        <Reveal>
          <div className="grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-ink/10 border-y-2 border-dashed border-ink/15">
            {[
              ["30 s", "pour enregistrer une commande avec acompte"],
              ["0 franc", "perdu : chaque reste est tracé et rappelé"],
              ["1 photo", "du tissu = zéro dispute à la livraison"],
            ].map(([n, t]) => (
              <div key={n} className="py-5 sm:py-6 sm:px-6 first:sm:pl-0">
                <p className="font-display font-extrabold text-3xl text-fern">{n}</p>
                <p className="text-sm text-ink/60 mt-1 max-w-[26ch]">{t}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= MARQUEE VILLES ================= */

const villes = ["Dakar", "Abidjan", "Bamako", "Ouagadougou", "Lomé", "Cotonou", "Douala", "Kinshasa", "Libreville", "Niamey", "Conakry", "Brazzaville"];

export function Marquee() {
  return (
    <div className="bg-goldbright text-ink border-y-2 border-ink/80 overflow-hidden py-3 -rotate-[0.6deg] scale-[1.01]">
      <div className="flex w-max animate-marquee gap-8 font-display font-bold text-lg uppercase tracking-wide whitespace-nowrap">
        {[...villes, ...villes].map((v, i) => (
          <span key={i} className="flex items-center gap-8">
            {v}
            <IconSpark size={16} className="text-flame" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================= LE PROBLÈME ================= */

const fuites = [
  { icon: <IconFranc size={20} />, label: "Restes « j'ai déjà payé » jamais prouvés", montant: 8500 },
  { icon: <IconFabric size={20} />, label: "Tissu égaré ou abîmé sans trace", montant: 12000 },
  { icon: <IconBell size={20} />, label: "Client non prévenu → retrait retardé", montant: 5000 },
];

export function Probleme() {
  return (
    <section id="probleme" className="relative bg-pine text-paper overflow-hidden py-20 md:py-28">
      <div className="absolute inset-0 dotgrid-dark" />
      <WaxEye className="absolute -bottom-24 -left-24 w-96 opacity-[0.08] animate-spin-slow" color="var(--color-goldbright)" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <Reveal>
            <Kicker dark>Le constat qui fâche</Kicker>
            <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
              L'argent s'évapore entre le cahier et la caisse.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 text-paper/75 text-lg leading-relaxed max-w-xl">
              Un acompte noté sur un coin de pagne, une mesure oubliée, un tissu sans photo… À la fin du mois, ce ne sont
              pas vos coutures qui ont un problème — c'est votre <b className="text-goldbright">traçabilité</b>.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <div className="mt-8 grid grid-cols-2 gap-4 max-w-md">
              <div className="border-l-4 border-flame pl-4">
                <p className="font-display font-extrabold text-3xl">23 %</p>
                <p className="text-sm text-paper/65">des restes ne sont jamais réclamés, faute de trace</p>
              </div>
              <div className="border-l-4 border-goldbright pl-4">
                <p className="font-display font-extrabold text-3xl">3 h</p>
                <p className="text-sm text-paper/65">perdues chaque semaine à fouiller les cahiers</p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={150}>
          <div className="relative bg-paper text-ink rounded-2xl shadow-2xl shadow-ink/50 rotate-[1.2deg] hover:rotate-0 transition-transform duration-500 max-w-md mx-auto w-full">
            <div className="flex items-center justify-between px-6 pt-6">
              <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink/50 uppercase">Cahier de pertes — semaine type</p>
              <IconAlert size={18} className="text-flame" />
            </div>
            <div className="px-6 mt-4">
              {fuites.map((f) => (
                <div key={f.label} className="flex items-center gap-4 py-3.5 border-b border-dashed border-ink/15">
                  <span className="grid place-items-center size-10 rounded-xl bg-flame/10 text-flame shrink-0">{f.icon}</span>
                  <p className="flex-1 text-sm font-semibold leading-snug">{f.label}</p>
                  <p className="font-mono font-bold text-flame whitespace-nowrap">− {fmtF(f.montant)}</p>
                </div>
              ))}
            </div>
            <div className="mx-6 my-4 stitched" />
            <div className="flex items-center justify-between px-6 pb-6">
              <p className="font-display font-bold text-lg">Évaporés / semaine</p>
              <p className="font-mono font-bold text-2xl text-flame">≈ 25 500 F</p>
            </div>
            <div className="bg-fern text-paper rounded-b-2xl px-6 py-3.5 flex items-center gap-2.5">
              <IconEye size={18} />
              <p className="text-sm font-semibold">Soit plus de 100 000 F par mois. Avec Fil d'Or, chaque franc laisse une trace.</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= LE FLUX ================= */

const etapes = [
  {
    n: "01",
    titre: "Prenez la commande + l'acompte",
    texte: "Nom, téléphone, modèle, prix, acompte. La fiche est créée en 30 secondes, le reste à payer est calculé tout seul.",
    chip: (
      <span className="inline-flex items-center gap-2 bg-pine text-paper rounded-lg px-3 py-2 font-mono text-xs font-bold">
        <IconFranc size={14} className="text-goldbright" /> Acompte 50 000 F · Reste 35 000 F
      </span>
    ),
  },
  {
    n: "02",
    titre: "Photographiez le tissu",
    texte: "Un clic, la caméra s'ouvre. La photo est datée et rangée dans la commande : plus jamais de dispute sur le pagne à la livraison.",
    chip: (
      <span className="inline-flex items-center gap-2 bg-card border border-ink/10 rounded-lg px-3 py-2 text-xs font-bold">
        <span className="grid place-items-center size-6 rounded-md bg-flame text-paper">
          <IconCamera size={13} />
        </span>
        wax-awa-01.jpg · 12 juin, 14:32
      </span>
    ),
  },
  {
    n: "03",
    titre: "Notez les mesures sans vous tromper",
    texte: "Poitrine, taille, hanches, longueur… Les cases habituelles sont déjà là. La fiche reste consultable à tout moment, même par l'apprenti.",
    chip: (
      <span className="inline-flex items-center gap-2 bg-card border border-ink/10 rounded-lg px-3 py-2 font-mono text-xs font-bold">
        <IconTape size={14} className="text-fern" /> Poitrine 96 · Taille 84 · Longueur 135
      </span>
    ),
  },
  {
    n: "04",
    titre: "L'app vous alerte au bon moment",
    texte: "Tenue terminée ? Marquez-la « prête » : une alerte s'allume. Échéance proche ou en retard ? Fil d'Or vous le dit avant le client.",
    chip: (
      <span className="inline-flex items-center gap-2 bg-goldbright text-ink rounded-lg px-3 py-2 text-xs font-bold">
        <IconBell size={14} /> CMD-1041 prête → prévenir Fatou Ndiaye
      </span>
    ),
  },
  {
    n: "05",
    titre: "Un bouton, le WhatsApp part au client",
    texte: "Le message s'écrit tout seul : numéro, modèle, reste à payer. Le client passe, paie le solde, vous encaissez. La boucle est bouclée.",
    chip: (
      <span className="inline-flex items-center gap-2 bg-wa text-paper rounded-lg px-3 py-2 text-xs font-bold">
        <IconWhatsApp size={14} /> « Votre boubou est prêt ! Reste : 35 000 F »
      </span>
    ),
  },
];

export function Flux() {
  return (
    <section id="flux" className="relative py-20 md:py-28 overflow-hidden">
      <WaxEye className="absolute top-10 -right-24 w-72 opacity-[0.08] animate-spin-slow" color="var(--color-flame)" />
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="max-w-2xl">
          <Kicker>Le flux Fil d'Or</Kicker>
          <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
            De l'acompte à la livraison, <span className="text-fern">cousu de fil blanc.</span>
          </h2>
          <p className="mt-5 text-lg text-ink/65">
            Cinq gestes, toujours dans le même ordre. Pensé pour être fait <b className="text-ink">debout, entre deux coutures</b>, pas derrière un bureau.
          </p>
        </Reveal>

        <div className="relative mt-14 md:mt-16">
          <div className="absolute left-[27px] md:left-[39px] top-4 bottom-4 border-l-2 border-dashed border-ink/25" aria-hidden />
          <div className="space-y-10 md:space-y-12">
            {etapes.map((e, i) => (
              <Reveal key={e.n} delay={i * 60}>
                <div className="relative flex gap-5 md:gap-8 items-start">
                  <div className="relative z-10 shrink-0">
                    <span className="grid place-items-center size-14 md:size-20 rounded-2xl bg-ink text-goldbright font-mono font-bold text-lg md:text-2xl shadow-[0_5px_0_0_var(--color-gold)]">
                      {e.n}
                    </span>
                  </div>
                  <div className="pt-1 md:pt-3 max-w-2xl">
                    <h3 className="font-display font-bold text-2xl md:text-3xl tracking-tight">{e.titre}</h3>
                    <p className="mt-2 text-ink/65 leading-relaxed">{e.texte}</p>
                    <div className="mt-4">{e.chip}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={100} className="mt-16">
          <TapeRule className="w-full -rotate-[0.5deg]" />
        </Reveal>
      </div>
    </section>
  );
}
