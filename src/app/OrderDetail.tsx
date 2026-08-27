import { useEffect, useRef, useState } from "react";
import { Btn, useToast } from "../components/ui";
import {
  IconX,
  IconCamera,
  IconPlus,
  IconTrash,
  IconWhatsApp,
  IconFranc,
  IconTape,
  IconBell,
  IconCheck,
  IconChevron,
  IconCalendar,
  IconEdit,
} from "../lib/icons";
import {
  useStore,
  uid,
  compressImage,
  fmtF,
  fmtDate,
  fmtHeure,
  relLivraison,
  resteDe,
  payeDe,
  STATUTS,
  openWhatsApp,
  msgConfirmation,
  msgPrete,
  msgRappelSolde,
  msgLivree,
  type Commande,
  type ModePaiement,
  type Statut,
} from "../lib/store";

const FLOW: Statut[] = ["nouvelle", "encours", "prete", "livree"];

export default function OrderDetail({ cmdId, onClose }: { cmdId: string; onClose: () => void }) {
  const store = useStore();
  const toast = useToast();
  const cmd = store.cmds.find((c) => c.id === cmdId);
  const [tab, setTab] = useState<"tissus" | "mesures" | "caisse">("tissus");
  const [montant, setMontant] = useState("");
  const [mode, setMode] = useState<ModePaiement>("Espèces");
  const [confirmSuppr, setConfirmSuppr] = useState(false);
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!cmd) return null;
  const reste = resteDe(cmd);
  const meta = STATUTS[cmd.statut];

  const avancer = () => {
    if (!meta.next) return;
    store.setStatut(cmd.id, meta.next);
    if (meta.next === "prete")
      toast.push({
        titre: `${cmd.numero} est prête !`,
        detail: `Prévenez ${cmd.clientNom} — l'alerte est dans la cloche.`,
        tone: "gold",
        action: { label: "Prévenir sur WhatsApp", onClick: () => { store.updateCommande(cmd.id, { notifiee: true }); openWhatsApp(cmd.clientTel, msgPrete(cmd)); } },
      });
    if (meta.next === "livree" && reste > 0)
      toast.push({
        titre: `Livrée — mais il reste ${fmtF(reste)}`,
        detail: `${cmd.clientNom} n'a pas tout payé. Relancez par WhatsApp.`,
        tone: "warn",
      });
    if (meta.next === "livree" && reste === 0)
      toast.push({ titre: `${cmd.numero} livrée et soldée`, detail: "Tout est encaissé. Beau travail !", tone: "ok" });
  };

  const encaisser = () => {
    const m = Number(montant);
    if (!m || m <= 0) return;
    store.addPaiement(cmd.id, m, mode);
    setMontant("");
    const nouveauReste = Math.max(0, reste - m);
    if (nouveauReste === 0)
      toast.push({ titre: `${cmd.numero} soldée — tout est payé`, detail: `${fmtF(m)} encaissés en ${mode}.`, tone: "ok" });
    else
      toast.push({
        titre: `${fmtF(m)} encaissés (${mode})`,
        detail: `Nouveau reste : ${fmtF(nouveauReste)}`,
        tone: "ok",
        action: { label: "Rappel WhatsApp du reste", onClick: () => openWhatsApp(cmd.clientTel, msgRappelSolde({ ...cmd, paiements: [...cmd.paiements, { id: "x", montant: m, mode, date: "" }] })) },
      });
  };

  const ajouterPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const src = await compressImage(f);
        store.addTissu(cmd.id, { id: uid(), src, label: f.name.replace(/\.[^.]+$/, ""), date: new Date().toISOString() });
      }
      toast.push({ titre: "Preuve tissu ajoutée", detail: "Photo datée et rangée dans la commande.", tone: "ok" });
    } catch {
      toast.push({ titre: "Photo illisible", detail: "Réessayez avec une autre image.", tone: "warn" });
    } finally {
      setBusy(false);
      if (camRef.current) camRef.current.value = "";
      if (galRef.current) galRef.current.value = "";
    }
  };

  const templates = [
    { label: "Confirmation", fn: msgConfirmation, icon: <IconCheck size={15} /> },
    { label: "Tenue prête", fn: msgPrete, icon: <IconBell size={15} />, notifie: true },
    { label: "Rappel du reste", fn: msgRappelSolde, icon: <IconFranc size={15} /> },
    { label: "Merci (livrée)", fn: msgLivree, icon: <IconWhatsApp size={15} /> },
  ];

  return (
    <div className="fixed inset-0 z-[75]">
      <div className="absolute inset-0 bg-ink/55 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full md:max-w-2xl bg-paper shadow-2xl animate-drawer flex flex-col">
        {/* entête */}
        <div className="bg-pine text-paper px-5 md:px-7 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-[0.2em] text-goldbright font-bold">{cmd.numero}</p>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl leading-tight truncate">{cmd.clientNom}</h2>
              <p className="text-sm text-paper/65 truncate">
                {cmd.modele} · <span className="font-mono">{cmd.clientTel}</span>
              </p>
            </div>
            <button onClick={onClose} className="grid place-items-center size-9 rounded-xl bg-paper/10 hover:bg-paper/20 cursor-pointer shrink-0" aria-label="Fermer">
              <IconX size={18} />
            </button>
          </div>
          {/* stepper */}
          <div className="mt-4 flex items-center gap-1.5">
            {FLOW.map((s, i) => {
              const actif = FLOW.indexOf(cmd.statut) >= i;
              return (
                <div key={s} className="flex-1">
                  <div className={`h-1.5 rounded-full ${actif ? (s === "prete" ? "bg-goldbright" : "bg-fern") : "bg-paper/15"} transition-colors`} />
                  <p className={`font-mono text-[9px] md:text-[10px] uppercase tracking-wider mt-1.5 ${actif ? "text-paper" : "text-paper/35"}`}>
                    {STATUTS[s].label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* actions rapides */}
        <div className="px-5 md:px-7 py-3.5 bg-card border-b border-ink/10 flex flex-wrap items-center gap-2.5">
          <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${meta.badge}`}>
            <span className={`size-2 rounded-full ${meta.dot} ${cmd.statut === "prete" ? "pulse-gold" : ""}`} />
            {meta.label}
          </span>
          {meta.next && (
            <Btn onClick={avancer} variant={meta.next === "prete" ? "gold" : "dark"} className="!px-4 !py-2 text-[13px]">
              {meta.nextLabel}
              <IconChevron size={14} />
            </Btn>
          )}
          <span className="ml-auto font-mono text-xs text-ink/50 flex items-center gap-1.5">
            <IconCalendar size={14} />
            Livraison {relLivraison(cmd.dateLivraison)}
            <input
              type="date"
              value={cmd.dateLivraison}
              onChange={(e) => e.target.value && store.updateCommande(cmd.id, { dateLivraison: e.target.value })}
              className="rounded-md border border-ink/15 bg-card px-1.5 py-0.5 font-mono text-xs outline-none focus:border-gold"
            />
          </span>
        </div>

        {/* bandeau alerte prête */}
        {cmd.statut === "prete" && !cmd.notifiee && (
          <div className="mx-5 md:mx-7 mt-4 bg-goldbright/20 border-2 border-goldbright rounded-2xl p-4 flex flex-wrap items-center gap-3 animate-pop">
            <span className="grid place-items-center size-10 rounded-full bg-goldbright text-ink pulse-gold">
              <IconBell size={20} />
            </span>
            <p className="flex-1 min-w-[180px] text-sm font-semibold">
              La tenue est finie — prévenez {cmd.clientNom.split(" ")[0]} tout de suite. Le message s'écrit tout seul.
            </p>
            <Btn
              variant="wa"
              className="!px-4 !py-2.5 text-[13px]"
              onClick={() => {
                store.updateCommande(cmd.id, { notifiee: true });
                openWhatsApp(cmd.clientTel, msgPrete(cmd));
              }}
            >
              <IconWhatsApp size={16} /> Prévenir sur WhatsApp
            </Btn>
          </div>
        )}

        {/* onglets */}
        <div className="px-5 md:px-7 mt-5 flex gap-1.5">
          {(
            [
              ["tissus", "Tissus", cmd.tissus.length],
              ["mesures", "Mesures", cmd.mesures.length],
              ["caisse", "Caisse", cmd.paiements.length],
            ] as const
          ).map(([k, l, n]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-4 py-2.5 rounded-t-xl text-sm font-bold cursor-pointer transition-colors border-2 border-b-0 ${
                tab === k ? "bg-card border-ink/10" : "bg-transparent border-transparent text-ink/45 hover:text-ink"
              }`}
            >
              {l} <span className={`font-mono text-xs ${tab === k ? "text-flame" : ""}`}>{n}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar bg-card border-t border-ink/10 px-5 md:px-7 py-5">
          {/* ===== TISSUS ===== */}
          {tab === "tissus" && (
            <div>
              <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => ajouterPhotos(e.target.files)} />
              <input ref={galRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => ajouterPhotos(e.target.files)} />
              <div className="flex flex-wrap gap-2">
                <button onClick={() => camRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-ink text-paper px-4 py-2.5 text-sm font-bold hover:bg-pine cursor-pointer active:scale-95 transition-transform">
                  <IconCamera size={16} className="text-goldbright" /> Photographier le tissu
                </button>
                <button onClick={() => galRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border-2 border-ink/15 px-4 py-2.5 text-sm font-bold hover:border-ink/40 cursor-pointer active:scale-95 transition-transform">
                  <IconPlus size={14} /> Depuis la galerie
                </button>
              </div>
              {busy && <p className="mt-2 font-mono text-xs text-ink/50">Compression en cours…</p>}
              {cmd.tissus.length === 0 ? (
                <div className="mt-5 border-2 border-dashed border-ink/15 rounded-2xl p-8 text-center">
                  <IconCamera size={32} className="mx-auto text-ink/25" />
                  <p className="mt-3 font-semibold text-ink/60">Aucune preuve tissu pour l'instant</p>
                  <p className="text-sm text-ink/40 mt-1">Photographiez le pagne dès maintenant : plus de dispute possible à la livraison.</p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cmd.tissus.map((t) => (
                    <figure key={t.id} className="group relative rounded-xl overflow-hidden border border-ink/10 animate-pop">
                      <img src={t.src} alt={t.label || "Tissu"} className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-500" />
                      <figcaption className="absolute inset-x-0 bottom-0 bg-ink/75 text-paper text-[10px] font-mono px-2.5 py-1.5 leading-tight">
                        {t.label ? `${t.label} · ` : ""}
                        {fmtDate(t.date)}, {fmtHeure(t.date)}
                      </figcaption>
                      <button
                        onClick={() => store.removeTissu(cmd.id, t.id)}
                        className="absolute top-2 right-2 grid place-items-center size-7 rounded-full bg-flame text-paper opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                        aria-label="Supprimer la photo"
                      >
                        <IconTrash size={13} />
                      </button>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== MESURES ===== */}
          {tab === "mesures" && (
            <div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {cmd.mesures.map((m) => (
                  <label key={m.id} className="flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2 focus-within:border-gold transition-colors">
                    <IconTape size={15} className="text-fern shrink-0" />
                    <input
                      className="flex-1 bg-transparent text-sm font-semibold outline-none min-w-0"
                      value={m.label}
                      onChange={(e) =>
                        store.setMesures(cmd.id, cmd.mesures.map((x) => (x.id === m.id ? { ...x, label: e.target.value } : x)))
                      }
                    />
                    <input
                      className="w-16 bg-transparent text-right font-mono font-bold text-sm outline-none"
                      value={m.valeur}
                      inputMode="decimal"
                      onChange={(e) =>
                        store.setMesures(cmd.id, cmd.mesures.map((x) => (x.id === m.id ? { ...x, valeur: e.target.value } : x)))
                      }
                    />
                    <span className="text-xs text-ink/40">cm</span>
                    <button
                      onClick={() => store.setMesures(cmd.id, cmd.mesures.filter((x) => x.id !== m.id))}
                      className="text-ink/25 hover:text-flame cursor-pointer"
                      aria-label="Retirer"
                    >
                      <IconX size={14} />
                    </button>
                  </label>
                ))}
              </div>
              <button
                onClick={() => store.setMesures(cmd.id, [...cmd.mesures, { id: uid(), label: "Nouvelle mesure", valeur: "" }])}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-fern hover:text-pine cursor-pointer"
              >
                <IconPlus size={15} /> Ajouter une mesure
              </button>
              {cmd.mesures.length === 0 && (
                <p className="mt-4 text-sm text-ink/45">Aucune mesure enregistrée — prenez le mètre ruban et ajoutez-les ici.</p>
              )}
            </div>
          )}

          {/* ===== CAISSE ===== */}
          {tab === "caisse" && (
            <div>
              <div className="grid grid-cols-3 divide-x divide-ink/10 rounded-2xl border-2 border-dashed border-ink/15 text-center">
                <div className="p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Total</p>
                  <p className="font-display font-extrabold text-xl mt-0.5">{fmtF(cmd.prix)}</p>
                </div>
                <div className="p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Payé</p>
                  <p className="font-display font-extrabold text-xl mt-0.5 text-fern">{fmtF(payeDe(cmd))}</p>
                </div>
                <div className="p-3.5 bg-flame/5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink/45">Reste</p>
                  <p className="font-display font-extrabold text-xl mt-0.5 text-flame">{fmtF(reste)}</p>
                </div>
              </div>

              <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mt-6 mb-2.5">Encaisser un paiement</p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  min={0}
                  step={500}
                  placeholder={reste > 0 ? `ex : ${Math.min(reste, 10000)}` : "Montant"}
                  value={montant}
                  onChange={(e) => setMontant(e.target.value)}
                  className="flex-1 min-w-[130px] rounded-xl border-2 border-ink/10 bg-paper px-3.5 py-2.5 text-sm font-mono font-bold outline-none focus:border-gold"
                />
                <select value={mode} onChange={(e) => setMode(e.target.value as ModePaiement)} className="rounded-xl border-2 border-ink/10 bg-paper px-3 py-2.5 text-sm font-semibold outline-none focus:border-gold">
                  {["Espèces", "Mobile Money", "Virement"].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
                <Btn onClick={encaisser} disabled={!Number(montant)} className="!py-2.5">
                  <IconFranc size={16} /> Encaisser
                </Btn>
              </div>

              <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mt-6 mb-2">Historique des paiements</p>
              {cmd.paiements.length === 0 ? (
                <p className="text-sm text-ink/45">Aucun paiement enregistré. Le premier acompte se note ici — pas sur un coin de pagne.</p>
              ) : (
                <ul className="space-y-2">
                  {cmd.paiements.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 rounded-xl bg-paper border border-ink/10 px-4 py-2.5">
                      <span className="grid place-items-center size-8 rounded-full bg-fern/12 text-fern">
                        <IconFranc size={15} />
                      </span>
                      <div className="flex-1">
                        <p className="font-mono font-bold text-sm">+ {fmtF(p.montant)}</p>
                        <p className="text-xs text-ink/45">
                          {p.mode} · {fmtDate(p.date)}
                        </p>
                      </div>
                      <IconCheck size={16} className="text-fern" />
                    </li>
                  ))}
                </ul>
              )}

              <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mt-6 mb-2">Messages WhatsApp tout prêts</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {templates.map((t) => (
                  <button
                    key={t.label}
                    onClick={() => {
                      if (t.notifie) store.updateCommande(cmd.id, { notifiee: true });
                      openWhatsApp(cmd.clientTel, t.fn(cmd));
                    }}
                    className="flex items-center gap-2.5 rounded-xl bg-wa text-paper px-4 py-3 text-sm font-bold hover:bg-[#166245] cursor-pointer active:scale-[0.98] transition-all"
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* note */}
          <div className="mt-8">
            <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-2 flex items-center gap-1.5">
              <IconEdit size={13} /> Note d'atelier
            </p>
            <textarea
              defaultValue={cmd.note ?? ""}
              key={cmd.id + (cmd.note ?? "")}
              onBlur={(e) => store.updateCommande(cmd.id, { note: e.target.value.trim() || undefined })}
              placeholder="Ex : broderie or au col, bouton de rechange dans la poche…"
              className="w-full rounded-xl border-2 border-ink/10 bg-paper px-3.5 py-2.5 text-sm outline-none focus:border-gold min-h-[64px] resize-y"
            />
          </div>

          {/* supprimer */}
          <div className="mt-6 mb-2 flex items-center justify-between">
            <p className="font-mono text-[11px] text-ink/35">
              Créée le {fmtDate(cmd.dateCreation)} · {cmd.numero}
            </p>
            {confirmSuppr ? (
              <span className="flex items-center gap-2">
                <button onClick={() => { store.removeCommande(cmd.id); toast.push({ titre: `${cmd.numero} supprimée`, tone: "warn" }); onClose(); }} className="text-xs font-bold bg-flame text-paper rounded-lg px-3 py-2 cursor-pointer">
                  Oui, supprimer
                </button>
                <button onClick={() => setConfirmSuppr(false)} className="text-xs font-bold rounded-lg px-3 py-2 hover:bg-ink/5 cursor-pointer">
                  Non
                </button>
              </span>
            ) : (
              <button onClick={() => setConfirmSuppr(true)} className="text-xs font-bold text-flame/80 hover:text-flame cursor-pointer inline-flex items-center gap-1.5">
                <IconTrash size={13} /> Supprimer
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
