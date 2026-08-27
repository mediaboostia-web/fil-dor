import { useMemo, useState } from "react";
import { Btn, useToast } from "../components/ui";
import {
  IconWhatsApp,
  IconChevronDown,
  IconPlus,
  IconUsers,
  IconFranc,
  IconSearch,
  IconHanger,
} from "../lib/icons";
import {
  useStore,
  resteDe,
  payeDe,
  fmtF,
  fmtDate,
  STATUTS,
  cleanPhone,
  type Commande,
} from "../lib/store";

interface ClientAgg {
  key: string;
  nom: string;
  tel: string;
  cmds: Commande[];
  paye: number;
  reste: number;
  derniere: string;
}

const couleurs = ["bg-flame", "bg-fern", "bg-gold", "bg-pine", "bg-wa"];

export default function Clients({
  onOpen,
  onNew,
}: {
  onOpen: (id: string) => void;
  onNew: (defaults: { clientNom: string; clientTel: string }) => void;
}) {
  const { cmds } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);

  const clients = useMemo(() => {
    const map = new Map<string, ClientAgg>();
    for (const c of cmds) {
      const key = cleanPhone(c.clientTel) || c.clientNom.toLowerCase();
      const ex = map.get(key);
      if (ex) {
        ex.cmds.push(c);
        ex.paye += payeDe(c);
        ex.reste += resteDe(c);
        if (c.dateCreation > ex.derniere) {
          ex.derniere = c.dateCreation;
          ex.nom = c.clientNom;
          ex.tel = c.clientTel;
        }
      } else {
        map.set(key, {
          key,
          nom: c.clientNom,
          tel: c.clientTel,
          cmds: [c],
          paye: payeDe(c),
          reste: resteDe(c),
          derniere: c.dateCreation,
        });
      }
    }
    const s = q.trim().toLowerCase();
    return [...map.values()]
      .filter((cl) => !s || cl.nom.toLowerCase().includes(s) || cl.tel.replace(/\s/g, "").includes(s.replace(/\s/g, "")))
      .sort((a, b) => b.derniere.localeCompare(a.derniere));
  }, [cmds, q]);

  const initiales = (nom: string) =>
    nom
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl tracking-tight">Clients</h1>
          <p className="text-ink/55 text-sm mt-0.5">
            {clients.length} client{clients.length > 1 ? "s" : ""} fidèle{clients.length > 1 ? "s" : ""} — chaque franc et chaque tissu, sur leur fiche.
          </p>
        </div>
        <label className="relative ml-auto w-full sm:w-72">
          <IconSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nom ou téléphone…"
            className="w-full rounded-xl border-2 border-ink/10 bg-card pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-gold transition-colors"
          />
        </label>
      </div>

      {clients.length === 0 ? (
        <div className="bg-card border-2 border-dashed border-ink/15 rounded-2xl p-12 text-center">
          <IconUsers size={36} className="mx-auto text-ink/20" />
          <p className="font-display font-bold text-xl mt-3">Aucun client trouvé</p>
          <p className="text-sm text-ink/50 mt-1">Ils apparaîtront dès votre première commande.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3.5">
          {clients.map((cl, i) => {
            const expanded = ouvert === cl.key;
            return (
              <article key={cl.key} className="bg-card border border-ink/10 rounded-2xl overflow-hidden hover:border-gold/60 hover:shadow-lg hover:shadow-ink/5 transition-all">
                <div className="p-5">
                  <div className="flex items-center gap-3.5">
                    <span className={`grid place-items-center size-12 rounded-2xl ${couleurs[i % couleurs.length]} text-paper font-display font-extrabold text-lg shrink-0`}>
                      {initiales(cl.nom)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-bold text-lg leading-tight truncate">{cl.nom}</h3>
                      <p className="font-mono text-xs text-ink/50">{cl.tel}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold text-fern">{fmtF(cl.paye)}</p>
                      {cl.reste > 0 ? (
                        <p className="text-[11px] font-bold text-flame">reste {fmtF(cl.reste)}</p>
                      ) : (
                        <p className="text-[11px] text-ink/40">à jour</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => {
                        openWhatsAppSafe(cl.tel, `Bonjour ${cl.nom.split(" ")[0]} 👋 Des nouvelles de ${"l'atelier Fil d'Or"} ! Un nouveau tissu est arrivé, pensez à votre prochaine tenue ✂️`);
                        toast.push({ titre: `WhatsApp ouvert pour ${cl.nom}`, tone: "ok" });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-wa/10 text-wa px-3 py-2 text-xs font-bold hover:bg-wa hover:text-paper cursor-pointer transition-colors"
                    >
                      <IconWhatsApp size={14} /> Écrire
                    </button>
                    <button
                      onClick={() => onNew({ clientNom: cl.nom, clientTel: cl.tel })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-goldbright text-ink px-3 py-2 text-xs font-bold hover:bg-gold cursor-pointer transition-colors"
                    >
                      <IconPlus size={13} /> Nouvelle commande
                    </button>
                    <button
                      onClick={() => setOuvert(expanded ? null : cl.key)}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-ink/55 hover:bg-ink/5 cursor-pointer"
                    >
                      {cl.cmds.length} commande{cl.cmds.length > 1 ? "s" : ""}
                      <IconChevronDown size={13} className={`transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                </div>

                <div className={`grid transition-all duration-300 ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <ul className="border-t border-dashed border-ink/15 divide-y divide-ink/5">
                      {cl.cmds.map((c) => (
                        <li key={c.id}>
                          <button onClick={() => onOpen(c.id)} className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-sand/50 cursor-pointer transition-colors">
                            {c.tissus[0] ? (
                              <img src={c.tissus[0].src} alt="" className="size-10 rounded-lg object-cover border border-ink/10" />
                            ) : (
                              <span className="grid place-items-center size-10 rounded-lg bg-sand text-ink/35">
                                <IconHanger size={16} />
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold truncate">
                                {c.numero} · {c.modele}
                              </p>
                              <p className="text-xs text-ink/45">
                                {fmtDate(c.dateCreation)} · <span className="font-mono">{fmtF(c.prix)}</span>
                                {resteDe(c) > 0 && <span className="text-flame font-bold"> · reste {fmtF(resteDe(c))}</span>}
                              </p>
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUTS[c.statut].badge}`}>{STATUTS[c.statut].label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function openWhatsAppSafe(tel: string, text: string) {
  window.open(`https://wa.me/${cleanPhone(tel)}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}
