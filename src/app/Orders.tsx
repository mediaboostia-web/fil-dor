import { useMemo, useState } from "react";
import { Btn, useToast } from "../components/ui";
import {
  IconSearch,
  IconPlus,
  IconChevron,
  IconWhatsApp,
  IconFranc,
  IconHanger,
  IconCheck,
} from "../lib/icons";
import {
  useStore,
  resteDe,
  fmtF,
  fmtDate,
  relLivraison,
  STATUTS,
  openWhatsApp,
  msgPrete,
  msgRappelSolde,
  msgConfirmation,
  type Statut,
  type Commande,
} from "../lib/store";

const FILTRES: { k: Statut | "toutes"; label: string }[] = [
  { k: "toutes", label: "Toutes" },
  { k: "nouvelle", label: "Nouvelles" },
  { k: "encours", label: "En cours" },
  { k: "prete", label: "Prêtes" },
  { k: "livree", label: "Livrées" },
];

export default function Orders({ onOpen, onNew }: { onOpen: (id: string) => void; onNew: () => void }) {
  const store = useStore();
  const toast = useToast();
  const [filtre, setFiltre] = useState<Statut | "toutes">("toutes");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...store.cmds]
      .filter((c) => filtre === "toutes" || c.statut === filtre)
      .filter(
        (c) =>
          !s ||
          c.clientNom.toLowerCase().includes(s) ||
          c.modele.toLowerCase().includes(s) ||
          c.numero.toLowerCase().includes(s) ||
          c.clientTel.replace(/\s/g, "").includes(s.replace(/\s/g, ""))
      )
      .sort((a, b) => b.dateCreation.localeCompare(a.dateCreation));
  }, [store.cmds, filtre, q]);

  const avancer = (c: Commande) => {
    const next = STATUTS[c.statut].next;
    if (!next) return;
    store.setStatut(c.id, next);
    if (next === "prete")
      toast.push({
        titre: `${c.numero} est prête !`,
        detail: `${c.clientNom} attend son ${c.modele}.`,
        tone: "gold",
        action: {
          label: "Prévenir sur WhatsApp",
          onClick: () => {
            store.updateCommande(c.id, { notifiee: true });
            openWhatsApp(c.clientTel, msgPrete(c));
          },
        },
      });
    else toast.push({ titre: `${c.numero} → ${STATUTS[next].label}`, tone: "ok" });
  };

  const waRapide = (c: Commande) => {
    const reste = resteDe(c);
    if (c.statut === "prete" || (c.statut === "encours" && reste === 0)) {
      store.updateCommande(c.id, { notifiee: true });
      openWhatsApp(c.clientTel, msgPrete(c));
    } else if (reste > 0) {
      openWhatsApp(c.clientTel, msgRappelSolde(c));
    } else {
      openWhatsApp(c.clientTel, msgConfirmation(c));
    }
  };

  const counts = (k: Statut | "toutes") =>
    k === "toutes" ? store.cmds.length : store.cmds.filter((c) => c.statut === k).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl tracking-tight">Commandes</h1>
          <p className="text-ink/55 text-sm mt-0.5">Chaque fiche = tissu photographié, mesures, caisse et numéro du client.</p>
        </div>
        <Btn onClick={onNew} className="ml-auto !px-5 !py-3">
          <IconPlus size={16} /> Nouvelle commande
        </Btn>
      </div>

      {/* filtres + recherche */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">
          {FILTRES.map((f) => (
            <button
              key={f.k}
              onClick={() => setFiltre(f.k)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-all cursor-pointer border-2 ${
                filtre === f.k ? "bg-ink text-paper border-ink" : "bg-card border-ink/10 text-ink/60 hover:border-ink/35"
              }`}
            >
              {f.label} <span className={`font-mono text-xs ${filtre === f.k ? "text-goldbright" : "text-ink/35"}`}>{counts(f.k)}</span>
            </button>
          ))}
        </div>
        <label className="relative md:ml-auto md:w-72">
          <IconSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Client, modèle, n°, téléphone…"
            className="w-full rounded-xl border-2 border-ink/10 bg-card pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-gold transition-colors"
          />
        </label>
      </div>

      {/* liste */}
      {list.length === 0 ? (
        <div className="bg-card border-2 border-dashed border-ink/15 rounded-2xl p-12 text-center">
          <IconHanger size={36} className="mx-auto text-ink/20" />
          <p className="font-display font-bold text-xl mt-3">Aucune commande ici</p>
          <p className="text-sm text-ink/50 mt-1">Changez de filtre, ou prenez votre première commande en 30 secondes.</p>
          <Btn onClick={onNew} className="mt-5">
            <IconPlus size={16} /> Nouvelle commande
          </Btn>
        </div>
      ) : (
        <div className="space-y-2.5">
          {list.map((c) => {
            const reste = resteDe(c);
            const meta = STATUTS[c.statut];
            const next = meta.next;
            const late = relLivraison(c.dateLivraison).startsWith("en retard");
            return (
              <article
                key={c.id}
                className="group bg-card border border-ink/10 rounded-2xl p-3.5 md:p-4 grid grid-cols-[auto_1fr_auto] md:grid-cols-[auto_1.25fr_0.8fr_0.8fr_auto_auto] gap-3 md:gap-4 items-center hover:border-gold/60 hover:shadow-lg hover:shadow-ink/5 transition-all cursor-pointer"
                onClick={() => onOpen(c.id)}
              >
                {/* vignette tissu */}
                {c.tissus[0] ? (
                  <img src={c.tissus[0].src} alt="" className="size-14 md:size-16 rounded-xl object-cover border border-ink/10" />
                ) : (
                  <span className="grid place-items-center size-14 md:size-16 rounded-xl bg-sand text-ink/35">
                    <IconHanger size={22} />
                  </span>
                )}

                {/* client + modèle */}
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.15em] text-ink/40 font-bold">
                    {c.numero} · CRÉÉE LE {fmtDate(c.dateCreation).toUpperCase()}
                  </p>
                  <h3 className="font-display font-bold text-lg leading-tight truncate">{c.clientNom}</h3>
                  <p className="text-sm text-ink/55 truncate">{c.modele}</p>
                </div>

                {/* livraison */}
                <div className="col-start-2 md:col-start-3">
                  <p className={`font-mono text-xs font-bold ${late ? "text-flame" : "text-ink/60"}`}>{fmtDate(c.dateLivraison)}</p>
                  <p className={`text-[11px] ${late ? "text-flame font-bold" : "text-ink/40"}`}>{relLivraison(c.dateLivraison)}</p>
                </div>

                {/* caisse */}
                <div className="col-start-2 md:col-start-4">
                  <p className="font-mono text-sm font-bold">{fmtF(c.prix)}</p>
                  {reste > 0 ? (
                    <p className="text-[11px] font-bold text-flame flex items-center gap-1">
                      <IconFranc size={11} /> reste {fmtF(reste)}
                    </p>
                  ) : (
                    <p className="text-[11px] font-bold text-fern flex items-center gap-1">
                      <IconCheck size={11} /> soldée
                    </p>
                  )}
                </div>

                {/* statut */}
                <span className={`col-start-3 md:col-start-5 row-start-1 md:row-auto justify-self-end md:justify-self-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${meta.badge}`}>
                  <span className={`size-1.5 rounded-full ${meta.dot} ${c.statut === "prete" ? "pulse-gold" : ""}`} />
                  {meta.label}
                </span>

                {/* actions */}
                <div className="col-span-3 md:col-span-1 flex md:flex-col gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                  {next && (
                    <button
                      onClick={() => avancer(c)}
                      title={meta.nextLabel}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold cursor-pointer active:scale-95 transition-transform ${
                        next === "prete" ? "bg-goldbright text-ink hover:bg-gold" : "bg-ink/5 hover:bg-ink/10"
                      }`}
                    >
                      {next === "prete" ? "Prête" : next === "livree" ? "Livrée" : "Démarrer"}
                    </button>
                  )}
                  <button
                    onClick={() => waRapide(c)}
                    title="Message WhatsApp"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-wa/10 text-wa px-3 py-2 text-xs font-bold hover:bg-wa hover:text-paper cursor-pointer active:scale-95 transition-all"
                  >
                    <IconWhatsApp size={14} /> WhatsApp
                  </button>
                  <button
                    onClick={() => onOpen(c.id)}
                    className="hidden md:grid place-items-center size-8 rounded-lg hover:bg-ink/5 text-ink/35 hover:text-ink cursor-pointer justify-self-end"
                    aria-label="Ouvrir"
                  >
                    <IconChevron size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
