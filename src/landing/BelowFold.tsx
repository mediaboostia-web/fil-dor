import { useMemo, useState } from "react";
import { Btn, LinkBtn, Kicker, Reveal, WaxEye } from "../components/ui";
import {
  IconNeedle,
  IconWhatsApp,
  IconFranc,
  IconCheck,
  IconChevronDown,
  IconArrow,
  IconStar,
  IconBell,
  IconCamera,
  IconSpark,
  IconTape,
} from "../lib/icons";
import { fmtF } from "../lib/store";

/* ================= WHATSAPP ================= */

export function WhatsAppSection() {
  const [sent, setSent] = useState(false);
  const [replied, setReplied] = useState(false);

  const envoyer = () => {
    if (sent) return;
    setSent(true);
    window.setTimeout(() => setReplied(true), 1400);
  };

  return (
    <section id="whatsapp" className="relative bg-sand py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 dotgrid" />
      <WaxEye className="absolute -top-20 -left-20 w-80 opacity-[0.08] animate-spin-slow" color="var(--color-fern)" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-2 gap-14 items-center">
        <div className="order-2 lg:order-1">
          <Reveal>
            {/* téléphone */}
            <div className="relative mx-auto w-[300px] md:w-[330px]">
              <div className="rounded-[2.4rem] border-[10px] border-ink bg-[#e7dfd0] shadow-2xl shadow-ink/35 overflow-hidden rotate-[-2deg] hover:rotate-0 transition-transform duration-500">
                {/* entête chat */}
                <div className="bg-pine text-paper px-4 py-3 flex items-center gap-3">
                  <span className="grid place-items-center size-9 rounded-full bg-goldbright text-ink font-display font-extrabold text-sm">AD</span>
                  <div className="leading-tight">
                    <p className="font-semibold text-sm">Awa Diallo</p>
                    <p className="text-[11px] text-paper/60">+221 77 654 32 10</p>
                  </div>
                  <IconWhatsApp size={18} className="ml-auto text-goldbright" />
                </div>
                {/* conversation */}
                <div className="p-4 min-h-[300px] space-y-3 text-[13px] leading-snug">
                  <p className="text-center font-mono text-[10px] text-ink/40 uppercase tracking-wider">Aujourd'hui</p>
                  {sent ? (
                    <>
                      <div className="animate-rise ml-8 bg-waout rounded-xl rounded-tr-sm border border-ink/10 p-2.5 shadow-sm">
                        <p className="font-bold text-xs text-wa mb-0.5">Atelier Fil d'Or</p>
                        <p className="text-ink/85">
                          Bonjour Awa 🎉 Votre <b>boubou brodé bazin</b> (CMD-1042) est PRÊT ! Passez quand vous voulez. Reste à payer :{" "}
                          <b>35 000 F</b> ✂️
                        </p>
                        <p className="text-right font-mono text-[10px] text-ink/40 mt-1">
                          18:42 <span className="text-wa font-bold">✓✓</span>
                        </p>
                      </div>
                      {replied && (
                        <div className="animate-rise mr-10 bg-card rounded-xl rounded-tl-sm border border-ink/10 p-2.5 shadow-sm">
                          <p className="text-ink/85">Super merci !! Je passe demain matin avec le reste 🙏</p>
                          <p className="text-right font-mono text-[10px] text-ink/40 mt-1">18:45</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-ink/45 py-10 font-mono text-xs">
                      Le message s'écrira ici, tout seul…
                    </div>
                  )}
                </div>
                {/* barre d'envoi */}
                <div className="bg-[#f4efe6] p-2.5 flex items-center gap-2">
                  <div className="flex-1 bg-card rounded-full border border-ink/10 px-4 py-2 text-xs text-ink/40">Message prêt à l'envoi…</div>
                  <button
                    onClick={envoyer}
                    aria-label="Envoyer"
                    className="grid place-items-center size-10 rounded-full bg-wa text-paper hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                  >
                    <IconArrow size={16} />
                  </button>
                </div>
              </div>
              {/* étiquette */}
              <div className="absolute -right-3 md:-right-10 top-1/3 bg-ink text-paper rounded-xl px-3 py-2 text-xs font-bold rotate-[4deg] shadow-lg">
                Appuyez pour essayer ↓
              </div>
            </div>
          </Reveal>
        </div>

        <div className="order-1 lg:order-2">
          <Reveal>
            <Kicker>L'alerte qui vend pour vous</Kicker>
            <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
              La tenue est finie ? <span className="text-wa">Le client le sait dans la seconde.</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 text-lg text-ink/70 leading-relaxed max-w-xl">
              Marquez la commande « prête » : Fil d'Or compose le message — <b className="text-ink">nom du client, modèle, reste à payer</b> — et
              l'ouvre dans WhatsApp, directement sur son numéro. Vous appuyez sur envoyer. C'est tout.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <ul className="mt-8 space-y-3.5">
              {[
                ["Numéro, modèle et solde remplis automatiquement", "Zéro faute de frappe, zéro oubli du reste à payer."],
                ["Rappel de solde avant retrait", "Le client arrive avec l'argent — pas « je te fais ça lundi »."],
                ["Message de merci après livraison", "Un client remercié revient, et envoie ses sœurs."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3.5 items-start">
                  <span className="mt-0.5 grid place-items-center size-6 rounded-full bg-wa/15 text-wa shrink-0">
                    <IconCheck size={13} />
                  </span>
                  <div>
                    <p className="font-bold">{t}</p>
                    <p className="text-sm text-ink/60">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ================= LA CAISSE (simulateur) ================= */

export function Caisse() {
  const [total, setTotal] = useState(60000);
  const [acompte, setAcompte] = useState(25000);
  const reste = Math.max(0, total - acompte);
  const pct = total > 0 ? Math.round((acompte / total) * 100) : 0;

  const message = useMemo(
    () =>
      `Bonjour, petit rappel de l'atelier 🙏 Pour votre commande (${fmtF(total)}), il reste un solde de ${fmtF(reste)}. Acompte déjà reçu : ${fmtF(acompte)}. Merci !`,
    [total, reste, acompte]
  );

  return (
    <section id="caisse" className="relative py-20 md:py-28 overflow-hidden">
      <WaxEye className="absolute -bottom-24 -right-24 w-96 opacity-[0.07] animate-spin-slow" color="var(--color-gold)" />
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <Reveal>
            <Kicker>La caisse sans trous</Kicker>
            <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
              Chaque acompte laisse <span className="text-fern">une trace indélébile.</span>
            </h2>
            <p className="mt-6 text-lg text-ink/70 leading-relaxed max-w-xl">
              Espèces, Orange Money, Wave, MTN MoMo… chaque paiement est enregistré sur la commande. Le <b className="text-ink">reste à payer</b> se
              calcule seul — et le client ne peut plus dire « j'ai tout donné ».
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Espèces", "Wave", "Orange Money", "MTN MoMo", "Moov Money", "Virement"].map((m) => (
                <span key={m} className="font-mono text-xs font-bold bg-ink/5 border border-ink/10 rounded-full px-3.5 py-1.5 text-ink/70">
                  {m}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={150}>
          <div className="bg-card rounded-3xl border border-ink/10 shadow-2xl shadow-ink/10 p-6 md:p-8 rotate-[1deg] hover:rotate-0 transition-transform duration-500">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink/50 uppercase">Simulateur — essayez</p>
              <IconFranc size={20} className="text-gold" />
            </div>

            <label className="block mt-6">
              <div className="flex justify-between text-sm font-semibold mb-1.5">
                <span>Prix de la commande</span>
                <span className="font-mono">{fmtF(total)}</span>
              </div>
              <input type="range" min={10000} max={200000} step={5000} value={total} onChange={(e) => setTotal(+e.target.value)} className="w-full" />
            </label>
            <label className="block mt-5">
              <div className="flex justify-between text-sm font-semibold mb-1.5">
                <span>Acompte reçu</span>
                <span className="font-mono text-fern">{fmtF(acompte)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={total}
                step={5000}
                value={Math.min(acompte, total)}
                onChange={(e) => setAcompte(+e.target.value)}
                className="w-full"
              />
            </label>

            {/* jauge */}
            <div className="mt-5 h-4 rounded-full bg-sand overflow-hidden border border-ink/10">
              <div className="h-full bg-fern transition-all duration-500 rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <p className="font-mono text-xs text-ink/50 mt-1.5">{pct} % déjà encaissé</p>

            <div className="mt-6 grid grid-cols-3 divide-x divide-ink/10 rounded-2xl border-2 border-dashed border-ink/15 text-center">
              <div className="p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Total</p>
                <p className="font-display font-extrabold text-lg md:text-xl mt-0.5">{fmtF(total)}</p>
              </div>
              <div className="p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Payé</p>
                <p className="font-display font-extrabold text-lg md:text-xl mt-0.5 text-fern">{fmtF(acompte)}</p>
              </div>
              <div className="p-3 bg-flame/5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Reste</p>
                <p className="font-display font-extrabold text-lg md:text-xl mt-0.5 text-flame">{fmtF(reste)}</p>
              </div>
            </div>

            {/* message généré */}
            <div className="mt-5 bg-waout rounded-xl rounded-tr-sm border border-ink/10 p-3.5">
              <p className="font-bold text-xs text-wa mb-1 flex items-center gap-1.5">
                <IconWhatsApp size={13} /> Rappel automatique
              </p>
              <p className="text-[13px] text-ink/80 leading-snug">{message}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ================= TÉMOIGNAGES ================= */

const avis = [
  {
    nom: "Awa Sarr",
    atelier: "Atelier Awa Couture · Dakar 🇸🇳",
    texte:
      "Avant, je notais tout dans un cahier qui traînait sous la machine. Avec Fil d'Or, je retrouve chaque acompte et chaque tissu en dix secondes. J'ai récupéré 40 000 F de restes « oubliés » dès le premier mois.",
    initiales: "AS",
    couleur: "bg-flame",
    rot: "md:-rotate-2",
  },
  {
    nom: "Ibrahim Konaté",
    atelier: "Konaté Élégance · Bamako 🇲🇱",
    texte:
      "La photo du tissu, c'est ce qui a tout changé. Plus de palabres sur la qualité du pagne à la livraison : le client a validé la photo, point final. Mon sérieux se voit, mes prix passent mieux.",
    initiales: "IK",
    couleur: "bg-fern",
    rot: "md:rotate-1 md:translate-y-6",
  },
  {
    nom: "Grâce Mavoungou",
    atelier: "Maison Grâce · Libreville 🇬🇦",
    texte:
      "L'alerte WhatsApp quand la tenue est prête, mes clientes adorent. Elles passent le jour même, paient le solde sans discuter — et reviennent avec leurs sœurs. Mon carnet est plein jusqu'à la Tabaski.",
    initiales: "GM",
    couleur: "bg-gold",
    rot: "md:-rotate-1",
  },
];

export function Avis() {
  return (
    <section id="avis" className="relative bg-pine text-paper py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 dotgrid-dark" />
      <WaxEye className="absolute -top-24 right-1/4 w-72 opacity-[0.08] animate-spin-slow" color="var(--color-goldbright)" />
      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        <Reveal className="max-w-2xl">
          <Kicker dark>Ils cousent déjà avec Fil d'Or</Kicker>
          <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
            Les ateliers qui l'utilisent <span className="text-goldbright">ne reviennent plus au cahier.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {avis.map((a, i) => (
            <Reveal key={a.nom} delay={i * 120}>
              <figure className={`h-full bg-paper text-ink rounded-2xl p-6 shadow-xl shadow-ink/40 ${a.rot} hover:rotate-0 hover:-translate-y-1 transition-transform duration-400`}>
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <IconStar key={j} size={15} />
                  ))}
                </div>
                <blockquote className="mt-4 leading-relaxed text-ink/80">« {a.texte} »</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className={`grid place-items-center size-11 rounded-full ${a.couleur} text-paper font-display font-extrabold`}>{a.initiales}</span>
                  <div>
                    <p className="font-bold">{a.nom}</p>
                    <p className="text-sm text-ink/55">{a.atelier}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= TARIFS ================= */

export function Tarifs() {
  return (
    <section id="tarifs" className="relative py-20 md:py-28 overflow-hidden">
      <WaxEye className="absolute -top-20 -left-20 w-72 opacity-[0.08] animate-spin-slow" color="var(--color-fern)" />
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <Reveal className="max-w-2xl">
          <Kicker>Tarifs simples comme un ourlet</Kicker>
          <h2 className="font-display font-extrabold tracking-tight leading-[1.02] text-4xl md:text-5xl mt-4">
            Commencez gratuit. <span className="text-fern">Payez quand ça rapporte.</span>
          </h2>
        </Reveal>
        <div className="mt-14 grid md:grid-cols-[0.9fr_1.1fr] gap-6 items-stretch">
          <Reveal>
            <div className="h-full bg-card border border-ink/10 rounded-3xl p-7 md:p-8 flex flex-col">
              <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-ink/50">Fil de coton</p>
              <p className="font-display font-extrabold text-5xl mt-3">
                0 F<span className="text-lg font-bold text-ink/40"> / toujours</span>
              </p>
              <p className="mt-2 text-ink/60">Pour démarrer l'atelier sans sortir un franc.</p>
              <ul className="mt-6 space-y-3 text-sm flex-1">
                {[
                  "25 commandes actives par mois",
                  "Photos de tissu illimitées (preuve datée)",
                  "Mesures & fiche client",
                  "Alertes commande prête",
                  "Messages WhatsApp en 1 bouton",
                ].map((f) => (
                  <li key={f} className="flex gap-2.5 items-start">
                    <IconCheck size={16} className="text-fern mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <LinkBtn href="#/app" variant="outline" className="mt-7 w-full">
                Ouvrir l'app gratuite
              </LinkBtn>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative h-full bg-ink text-paper rounded-3xl p-7 md:p-9 shadow-2xl shadow-ink/40 border-2 border-goldbright flex flex-col">
              <span className="absolute -top-4 right-8 bg-goldbright text-ink font-mono text-[11px] font-bold tracking-wider uppercase rounded-full px-4 py-1.5 rotate-2">
                Le choix des pros
              </span>
              <p className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-goldbright">Aiguille d'or</p>
              <p className="font-display font-extrabold text-5xl mt-3">
                2 900 F<span className="text-lg font-bold text-paper/40"> / mois</span>
              </p>
              <p className="mt-2 text-paper/60">Moins qu'un seul reste oublié. Rentabilisé la première semaine.</p>
              <ul className="mt-6 space-y-3 text-sm flex-1">
                {[
                  "Commandes & clients illimités",
                  "Stats caisse : encaissé, restes, fuites",
                  "Alertes échéances & retards en avance",
                  "Multi-ouvriers : chacun ses commandes",
                  "Export comptable (JSON / partage)",
                  "Support WhatsApp 7 j/7, en français",
                ].map((f) => (
                  <li key={f} className="flex gap-2.5 items-start">
                    <span className="grid place-items-center size-5 rounded-full bg-goldbright text-ink shrink-0 mt-0.5">
                      <IconCheck size={12} />
                    </span>
                    <span className="text-paper/85">{f}</span>
                  </li>
                ))}
              </ul>
              <LinkBtn href="#/app" className="mt-7 w-full">
                Essayer 30 jours offerts
                <IconArrow size={16} />
              </LinkBtn>
              <p className="mt-3 text-center font-mono text-[11px] text-paper/45">Payable par Wave · Orange Money · MTN MoMo · Moov</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ================= FAQ ================= */

const faqs = [
  {
    q: "Est-ce que ça marche sans connexion internet ?",
    r: "Oui. Vos commandes, mesures et photos sont enregistrées sur le téléphone. Seule l'envoi du message WhatsApp demande de la connexion — et il part dès que le réseau revient.",
  },
  {
    q: "Comment le message WhatsApp est-il envoyé ?",
    r: "Un seul bouton sur la commande : Fil d'Or écrit le message (nom, modèle, reste à payer) et ouvre WhatsApp directement sur le numéro du client. Vous appuyez sur envoyer, c'est parti.",
  },
  {
    q: "Les photos de tissu ne vont-elles pas remplir mon téléphone ?",
    r: "Non : chaque photo est compressée automatiquement (environ 50 fois plus légère), tout en restant nette pour prouver l'état du pagne. La date et l'heure sont enregistrées avec.",
  },
  {
    q: "Ça marche sur iPhone et Android ?",
    r: "Sur les deux, directement dans le navigateur — rien à installer, rien à mettre à jour. Ouvrez l'app, travaillez.",
  },
  {
    q: "Et si le client n'a pas WhatsApp ?",
    r: "Son numéro reste enregistré sur la fiche : un appel suffit. Et la trace de l'acompte, des mesures et du tissu reste là, quoi qu'il arrive.",
  },
  {
    q: "Puis-je suivre plusieurs ouvriers ou apprentis ?",
    r: "Avec le plan Aiguille d'Or, chaque ouvrier voit ses commandes, et vous voyez la caisse de tout l'atelier — les restes et les fuites apparaissent en un coup d'œil.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative bg-sand py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 dotgrid" />
      <div className="relative mx-auto max-w-3xl px-4 md:px-8">
        <Reveal className="text-left">
          <Kicker>On vous répond</Kicker>
          <h2 className="font-display font-extrabold tracking-tight text-4xl md:text-5xl mt-4">Questions de l'atelier</h2>
        </Reveal>
        <div className="mt-10 space-y-3">
          {faqs.map((f, i) => (
            <Reveal key={f.q} delay={i * 50}>
              <div className="bg-card border border-ink/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 md:px-6 py-4 text-left font-display font-bold text-lg cursor-pointer hover:bg-ink/[0.02]"
                >
                  {f.q}
                  <span
                    className={`grid place-items-center size-8 rounded-full border-2 border-ink/15 shrink-0 transition-transform duration-300 ${
                      open === i ? "rotate-180 bg-goldbright border-goldbright" : ""
                    }`}
                  >
                    <IconChevronDown size={16} />
                  </span>
                </button>
                <div className={`grid transition-all duration-300 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <p className="px-5 md:px-6 pb-5 text-ink/70 leading-relaxed">{f.r}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================= CTA FINAL + FOOTER ================= */

export function CtaFinal() {
  return (
    <section className="relative bg-ink text-paper py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0 dotgrid-dark" />
      <WaxEye className="absolute -bottom-28 -left-28 w-96 opacity-10 animate-spin-slow" color="var(--color-flame)" />
      <WaxEye className="absolute -top-24 -right-24 w-80 opacity-10 animate-spin-slow" color="var(--color-goldbright)" />
      <div className="relative mx-auto max-w-4xl px-4 md:px-8 text-center">
        <Reveal>
          <p className="font-mono text-xs font-bold tracking-[0.25em] uppercase text-goldbright flex items-center justify-center gap-2">
            <IconTape size={16} /> Prêt en 30 secondes, sans installation
          </p>
          <h2 className="font-display font-extrabold tracking-tight leading-[1] text-5xl md:text-7xl mt-6">
            Ouvrez votre atelier <span className="text-goldbright">numérique</span> aujourd'hui.
          </h2>
          <p className="mt-6 text-lg text-paper/65 max-w-xl mx-auto">
            La prochaine commande qui entre, enregistrez-la proprement. Le prochain reste, encaissez-le. Le prochain « c'est prêt ? »,
            répondez avant qu'il finisse.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <LinkBtn href="#/app" className="!px-8 !py-4 text-base">
              Ouvrir l'app — c'est gratuit
              <IconArrow size={18} />
            </LinkBtn>
            <a
              href="https://wa.me/221770000000?text=Bonjour%20Fil%20d%27Or%20!%20Je%20suis%20tailleur%20et%20je%20veux%20une%20d%C3%A9mo."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-bold rounded-xl px-6 py-4 text-base bg-wa text-paper hover:bg-[#166245] shadow-[0_4px_0_0_#0e4630] active:shadow-none active:translate-y-1 transition-all"
            >
              <IconWhatsApp size={19} />
              Demander une démo WhatsApp
            </a>
          </div>
          <p className="mt-6 font-mono text-xs text-paper/40">Gratuit jusqu'à 25 commandes / mois · Aucune carte bancaire demandée</p>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#0a1a14] text-paper/70 pt-14 pb-8">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
          <div>
            <a href="#/" className="flex items-center gap-2.5">
              <span className="grid place-items-center size-9 rounded-xl bg-pine text-goldbright">
                <IconNeedle size={20} />
              </span>
              <span className="font-display font-extrabold text-lg text-paper">Fil d'Or</span>
            </a>
            <p className="mt-4 text-sm leading-relaxed max-w-xs">
              L'application des tailleurs et couturières d'Afrique de l'Ouest et du Centre. Chaque tissu photographié, chaque franc tracé, chaque
              client prévenu à temps.
            </p>
            <p className="mt-4 font-mono text-xs text-paper/40">Fait avec soin à Dakar · Servi de Nouakchott à Kinshasa</p>
          </div>
          {[
            ["Produit", [["Le problème", "#probleme"], ["Le flux complet", "#flux"], ["Alertes WhatsApp", "#whatsapp"], ["La caisse", "#caisse"]]],
            ["Atelier", [["Avis de tailleurs", "#avis"], ["Tarifs", "#tarifs"], ["FAQ", "#faq"], ["Ouvrir l'app", "#/app"]]],
            ["Contact", [["Démo WhatsApp", "https://wa.me/221770000000"], ["bonjour@fildor.app", "mailto:bonjour@fildor.app"], ["+221 77 000 00 00", "tel:+221770000000"]]],
          ].map(([titre, items]) => (
            <div key={titre as string}>
              <p className="font-display font-bold text-paper">{titre as string}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {(items as [string, string][]).map(([l, h]) => (
                  <li key={l}>
                    <a href={h} target={h.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="hover:text-goldbright transition-colors">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-6 border-t border-paper/10 flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-mono text-paper/35">
          <p>© 2026 Fil d'Or — Chaque franc tracé, chaque tenue livrée.</p>
          <p className="flex items-center gap-1.5">
            <IconSpark size={13} className="text-goldbright" />
            Wax, bazin, dentelle &amp; données bien gardées
          </p>
        </div>
      </div>
    </footer>
  );
}
