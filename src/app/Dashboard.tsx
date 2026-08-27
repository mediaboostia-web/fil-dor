import { Btn, Reveal } from "../components/ui";
import {
  IconBell,
  IconAlert,
  IconCheck,
  IconChevron,
  IconFranc,
  IconHanger,
  IconScissors,
  IconWhatsApp,
  IconClock,
  IconPlus,
  IconSpark,
} from "../lib/icons";
import {
  useStore,
  getAlertes,
  resteDe,
  fmtF,
  fmtDate,
  relLivraison,
  STATUTS,
  openWhatsApp,
  msgPrete,
  type Commande,
} from "../lib/store";

export default function Dashboard({
  onOpen,
  onNew,
}: {
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const { cmds } = useStore();
  const alertes = getAlertes(cmds);

  const actives = cmds.filter((c) => c.statut === "nouvelle" || c.statut === "encours");
  const pretes = cmds.filter((c) => c.statut === "prete");
  const resteTotal = cmds.reduce((s, c) => s + resteDe(c), 0);
  const sous7j = cmds.filter((c) => {
    if (c.statut === "livree") return false;
    const d = new Date(c.dateLivraison + "T00:00:00").getTime();
    return d - Date.now() <= 7 * 86400000;
  });

  const prochaines = [...cmds]
    .filter((c) => c.statut !== "livree")
    .sort((a, b) => a.dateLivraison.localeCompare(b.dateLivraison))
    .slice(0, 5);

  const encaisserReste = (c: Commande) => {
    openWhatsApp(c.clientTel, `Bonjour ${c.clientNom.split(" ")[0]} 🙏 Petit rappel de l'atelier : pour votre commande ${c.numero} (${c.modele}), il reste un solde de ${fmtF(resteDe(c))}. Merci !`);
  };

  const heure = new Date().getHours();
  const salut = heure < 12 ? "Bonjour" : heure < 18 ? "Bon après-midi" : "Bonsoir";
  const dateLongue = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      {/* accueil */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.22em] uppercase text-ink/45 capitalize">{dateLongue}</p>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl tracking-tight mt-1">
            {salut}, patron·ne <span className="text-flame">✂</span>
          </h1>
          <p className="text-ink/60 mt-1 text-sm md:text-base">
            {actives.length} commande{actives.length > 1 ? "s" : ""} sur la machine · {pretes.length} prête{pretes.length > 1 ? "s" : ""} à remettre ·{" "}
            {alertes.length} alerte{alertes.length > 1 ? "s" : ""}
          </p>
        </div>
        <Btn onClick={onNew} className="!px-5 !py-3">
          <IconPlus size={16} /> Nouvelle commande
        </Btn>
      </div>

      {/* chiffres */}
      <div className="grid md:grid-cols-[1.25fr_1fr_1fr_1fr] gap-3">
        <Reveal>
          <button
            onClick={() => alertes.length && onOpen(alertes[0].cmdId)}
            className="w-full h-full text-left bg-ink text-paper rounded-2xl p-5 relative overflow-hidden group cursor-pointer hover:-translate-y-0.5 transition-transform"
          >
            <span className="absolute -right-6 -top-6 opacity-15 group-hover:rotate-45 transition-transform duration-500">
              <IconFranc size={110} />
            </span>
            <p className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-goldbright">Reste à encaisser</p>
            <p className="font-display font-extrabold text-4xl md:text-[2.6rem] mt-2 leading-none">{fmtF(resteTotal)}</p>
            <p className="text-paper/55 text-sm mt-2">
              sur {cmds.length} commande{cmds.length > 1 ? "s" : ""} — chaque franc est tracé ici
            </p>
            <span className="inline-flex items-center gap-1 text-goldbright text-xs font-bold mt-3">
              Voir les restes <IconChevron size={12} />
            </span>
          </button>
        </Reveal>
        {[
          {
            label: "Sur la machine",
            val: actives.length,
            sub: "nouvelles + en cours",
            icon: <IconScissors size={22} />,
            tint: "text-fern bg-fern/10",
          },
          {
            label: "Prêtes à remettre",
            val: pretes.length,
            sub: "alerte WhatsApp à envoyer",
            icon: <IconBell size={22} />,
            tint: "text-gold bg-goldbright/15",
            pulse: pretes.length > 0,
          },
          {
            label: "Livraisons sous 7 jours",
            val: sous7j.length,
            sub: "échéances à tenir",
            icon: <IconClock size={22} />,
            tint: "text-flame bg-flame/10",
          },
        ].map((s, i) => (
          <Reveal key={s.label} delay={i * 70}>
            <div className="h-full bg-card border border-ink/10 rounded-2xl p-5 flex flex-col hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 transition-all">
              <span className={`grid place-items-center size-10 rounded-xl ${s.tint} ${s.pulse ? "pulse-gold" : ""}`}>{s.icon}</span>
              <p className="font-display font-extrabold text-4xl mt-3 leading-none">{s.val}</p>
              <p className="font-bold text-sm mt-2">{s.label}</p>
              <p className="text-xs text-ink/45 mt-0.5">{s.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        {/* alertes */}
        <Reveal>
          <section className="bg-card border border-ink/10 rounded-2xl overflow-hidden">
            <header className="flex items-center gap-2.5 px-5 py-4 border-b border-dashed border-ink/15">
              <span className={`grid place-items-center size-8 rounded-full bg-flame/10 text-flame ${alertes.length ? "pulse-gold" : ""}`}>
                <IconBell size={16} />
              </span>
              <h2 className="font-display font-bold text-lg">Alertes de l'atelier</h2>
              <span className="ml-auto font-mono text-xs font-bold bg-ink text-paper rounded-full px-2.5 py-1">{alertes.length}</span>
            </header>
            {alertes.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <IconSpark size={28} className="mx-auto text-gold" />
                <p className="font-semibold mt-2">Tout est sous contrôle</p>
                <p className="text-sm text-ink/50 mt-1">Aucune échéance proche, aucun reste oublié, toutes les clientes prévenues.</p>
              </div>
            ) : (
              <ul className="divide-y divide-ink/5">
                {alertes.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => onOpen(a.cmdId)}
                      className="w-full flex items-center gap-3.5 px-5 py-3.5 text-left hover:bg-sand/50 cursor-pointer group transition-colors"
                    >
                      <span
                        className={`grid place-items-center size-9 rounded-xl shrink-0 ${
                          a.niveau === "danger" ? "bg-flame/12 text-flame" : a.niveau === "warn" ? "bg-goldbright/20 text-[#8a5c10]" : "bg-fern/12 text-fern"
                        }`}
                      >
                        {a.niveau === "danger" ? <IconAlert size={17} /> : a.niveau === "warn" ? <IconClock size={17} /> : <IconWhatsApp size={17} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm leading-tight">{a.titre}</p>
                        <p className="text-xs text-ink/50 truncate">{a.detail}</p>
                      </div>
                      <IconChevron size={15} className="text-ink/25 group-hover:text-ink group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Reveal>

        {/* prochaines livraisons */}
        <Reveal delay={100}>
          <section className="bg-card border border-ink/10 rounded-2xl overflow-hidden">
            <header className="flex items-center gap-2.5 px-5 py-4 border-b border-dashed border-ink/15">
              <span className="grid place-items-center size-8 rounded-full bg-fern/10 text-fern">
                <IconHanger size={16} />
              </span>
              <h2 className="font-display font-bold text-lg">Prochaines livraisons</h2>
            </header>
            {prochaines.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink/50 text-center">Aucune commande active — prenez-en une !</p>
            ) : (
              <ul className="divide-y divide-ink/5">
                {prochaines.map((c) => {
                  const late = relLivraison(c.dateLivraison).startsWith("en retard");
                  const today = relLivraison(c.dateLivraison) === "aujourd'hui";
                  return (
                    <li key={c.id}>
                      <button onClick={() => onOpen(c.id)} className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-sand/50 cursor-pointer transition-colors">
                        {c.tissus[0] ? (
                          <img src={c.tissus[0].src} alt="" className="size-11 rounded-lg object-cover border border-ink/10 shrink-0" />
                        ) : (
                          <span className="grid place-items-center size-11 rounded-lg bg-sand text-ink/40 shrink-0">
                            <IconHanger size={18} />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm truncate">{c.clientNom}</p>
                          <p className="text-xs text-ink/50 truncate">
                            {c.numero} · {c.modele}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`font-mono text-xs font-bold ${late ? "text-flame" : today ? "text-gold" : "text-ink/60"}`}>
                            {fmtDate(c.dateLivraison)}
                          </p>
                          <p className={`text-[11px] ${late ? "text-flame font-bold" : "text-ink/40"}`}>{relLivraison(c.dateLivraison)}</p>
                        </div>
                        <span className={`hidden sm:inline-block size-2 rounded-full shrink-0 ${STATUTS[c.statut].dot}`} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <footer className="px-5 py-3.5 border-t border-dashed border-ink/15 flex items-center justify-between">
              <p className="text-xs text-ink/45">Restes les plus urgents :</p>
              <div className="flex gap-1.5">
                {cmds
                  .filter((c) => resteDe(c) > 0)
                  .slice(0, 3)
                  .map((c) => (
                    <button
                      key={c.id}
                      onClick={() => encaisserReste(c)}
                      title={`Rappeler ${c.clientNom} — reste ${fmtF(resteDe(c))}`}
                      className="grid place-items-center size-8 rounded-lg bg-wa/10 text-wa hover:bg-wa hover:text-paper cursor-pointer transition-colors"
                    >
                      <IconWhatsApp size={15} />
                    </button>
                  ))}
                {cmds.every((c) => resteDe(c) === 0) && (
                  <span className="flex items-center gap-1 text-xs font-bold text-fern">
                    <IconCheck size={13} /> Tout est soldé
                  </span>
                )}
              </div>
            </footer>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
