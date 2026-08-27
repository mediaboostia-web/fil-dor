import { useRef, useState } from "react";
import { Modal, Btn, useToast } from "../components/ui";
import {
  IconCamera,
  IconX,
  IconPlus,
  IconFranc,
  IconTape,
  IconFabric,
  IconWhatsApp,
  IconCalendar,
} from "../lib/icons";
import {
  useStore,
  uid,
  dayOffset,
  compressImage,
  fmtF,
  msgConfirmation,
  openWhatsApp,
  MESURES_DEFAUT,
  type Commande,
  type ModePaiement,
  type Photo,
  type Mesure,
} from "../lib/store";

const inputCls =
  "w-full rounded-xl border-2 border-ink/10 bg-card px-3.5 py-2.5 text-sm font-medium outline-none focus:border-gold transition-colors placeholder:text-ink/30";

export default function OrderForm({
  open,
  onClose,
  defaults,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  defaults?: { clientNom?: string; clientTel?: string };
  onSaved?: (c: Commande) => void;
}) {
  const store = useStore();
  const toast = useToast();

  const [nom, setNom] = useState(defaults?.clientNom ?? "");
  const [tel, setTel] = useState(defaults?.clientTel ?? "");
  const [modele, setModele] = useState("");
  const [livraison, setLivraison] = useState(dayOffset(7));
  const [prix, setPrix] = useState<string>("");
  const [acompte, setAcompte] = useState<string>("");
  const [mode, setMode] = useState<ModePaiement>("Espèces");
  const [note, setNote] = useState("");
  const [mesures, setMesures] = useState<Mesure[]>(() =>
    MESURES_DEFAUT.map((label) => ({ id: uid(), label, valeur: "" }))
  );
  const [tissus, setTissus] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  const ajouterPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const photos = await Promise.all(
        Array.from(files).map(async (f) => ({
          id: uid(),
          src: await compressImage(f),
          label: f.name.replace(/\.[^.]+$/, ""),
          date: new Date().toISOString(),
        }))
      );
      setTissus((xs) => [...xs, ...photos]);
    } catch {
      toast.push({ titre: "Photo illisible", detail: "Réessayez avec une autre image.", tone: "warn" });
    } finally {
      setBusy(false);
      if (camRef.current) camRef.current.value = "";
      if (galRef.current) galRef.current.value = "";
    }
  };

  const enregistrer = () => {
    const prixN = Number(prix);
    const acompteN = Number(acompte) || 0;
    if (!nom.trim() || !tel.trim() || !modele.trim()) {
      setErr("Nom du client, téléphone et modèle sont obligatoires.");
      return;
    }
    if (!prixN || prixN <= 0) {
      setErr("Indiquez le prix total de la commande.");
      return;
    }
    setErr("");
    const cmd: Commande = {
      id: uid(),
      numero: store.nextNumero(),
      clientNom: nom.trim(),
      clientTel: tel.trim(),
      modele: modele.trim(),
      tissus,
      mesures: mesures.filter((m) => m.valeur.trim() !== ""),
      prix: prixN,
      paiements: acompteN > 0 ? [{ id: uid(), montant: acompteN, mode, date: new Date().toISOString() }] : [],
      statut: "nouvelle",
      dateCreation: dayOffset(0),
      dateLivraison: livraison || dayOffset(7),
      note: note.trim() || undefined,
    };
    store.addCommande(cmd);
    toast.push({
      titre: `${cmd.numero} enregistrée — ${cmd.clientNom}`,
      detail: acompteN > 0 ? `Acompte de ${fmtF(acompteN)} encaissé. Reste : ${fmtF(prixN - acompteN)}` : "Aucun acompte reçu pour l'instant.",
      tone: "ok",
      action: { label: "Envoyer la confirmation WhatsApp", onClick: () => openWhatsApp(cmd.clientTel, msgConfirmation(cmd)) },
    });
    onSaved?.(cmd);
    onClose();
    // reset
    setNom(""); setTel(""); setModele(""); setPrix(""); setAcompte(""); setNote("");
    setMesures(MESURES_DEFAUT.map((label) => ({ id: uid(), label, valeur: "" })));
    setTissus([]);
    setLivraison(dayOffset(7));
  };

  const reste = Math.max(0, (Number(prix) || 0) - (Number(acompte) || 0));

  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="sticky top-0 z-10 flex items-center justify-between bg-card/95 backdrop-blur px-6 md:px-8 py-4 border-b border-dashed border-ink/15">
        <div>
          <h2 className="font-display font-extrabold text-2xl">Nouvelle commande</h2>
          <p className="font-mono text-[11px] text-ink/45 tracking-wider uppercase">30 secondes chrono</p>
        </div>
        <button onClick={onClose} className="grid place-items-center size-9 rounded-xl hover:bg-ink/5 cursor-pointer" aria-label="Fermer">
          <IconX size={18} />
        </button>
      </div>

      <div className="px-6 md:px-8 py-6 grid md:grid-cols-2 gap-x-8 gap-y-5">
        {/* client */}
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-2">Le client</p>
          <input className={inputCls} placeholder="Nom complet — ex : Awa Diallo" value={nom} onChange={(e) => setNom(e.target.value)} />
          <input
            className={`${inputCls} mt-2.5`}
            placeholder="WhatsApp avec indicatif — ex : +221 77 123 45 67"
            value={tel}
            onChange={(e) => setTel(e.target.value)}
          />
        </div>
        {/* modèle + livraison */}
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-2">La commande</p>
          <input className={inputCls} placeholder="Modèle — ex : Boubou brodé 3 pièces" value={modele} onChange={(e) => setModele(e.target.value)} list="modeles" />
          <datalist id="modeles">
            {["Boubou brodé", "Robe Ankara", "Tenue wax homme", "Tailleur pagne tissé", "Chemise brodée", "Ensemble mère & fille"].map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
          <label className="flex items-center gap-2.5 mt-2.5">
            <IconCalendar size={16} className="text-ink/40" />
            <input type="date" className={inputCls} value={livraison} onChange={(e) => setLivraison(e.target.value)} />
          </label>
        </div>

        {/* caisse */}
        <div className="md:col-span-2 bg-sand/60 border border-ink/10 rounded-2xl p-4">
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-3 flex items-center gap-1.5">
            <IconFranc size={14} className="text-gold" /> La caisse — tout de suite, pas plus tard
          </p>
          <div className="grid sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-ink/60">Prix total (F)</span>
              <input type="number" min={0} step={500} className={`${inputCls} mt-1 font-mono`} placeholder="85 000" value={prix} onChange={(e) => setPrix(e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-ink/60">Acompte reçu (F)</span>
              <input type="number" min={0} step={500} className={`${inputCls} mt-1 font-mono`} placeholder="50 000" value={acompte} onChange={(e) => setAcompte(e.target.value)} />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-ink/60">Mode de paiement</span>
              <select className={`${inputCls} mt-1`} value={mode} onChange={(e) => setMode(e.target.value as ModePaiement)}>
                {["Espèces", "Mobile Money", "Virement"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm font-semibold">
            Reste à payer : <span className={`font-mono ${reste > 0 ? "text-flame" : "text-fern"}`}>{fmtF(reste)}</span>
            {Number(acompte) > 0 && reste === 0 && <span className="ml-2 text-fern font-bold">— tout est payé, bravo</span>}
          </p>
        </div>

        {/* mesures */}
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-2 flex items-center gap-1.5">
            <IconTape size={14} className="text-fern" /> Les mesures (cm)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {mesures.map((m) => (
              <label key={m.id} className="flex items-center gap-1.5">
                <input
                  className="w-[46%] rounded-lg border border-ink/10 bg-card px-2 py-2 text-xs font-semibold outline-none focus:border-gold"
                  value={m.label}
                  onChange={(e) => setMesures((xs) => xs.map((x) => (x.id === m.id ? { ...x, label: e.target.value } : x)))}
                />
                <input
                  className="flex-1 rounded-lg border border-ink/10 bg-card px-2 py-2 text-xs font-mono font-bold outline-none focus:border-gold"
                  placeholder="—"
                  inputMode="decimal"
                  value={m.valeur}
                  onChange={(e) => setMesures((xs) => xs.map((x) => (x.id === m.id ? { ...x, valeur: e.target.value } : x)))}
                />
              </label>
            ))}
          </div>
          <button
            onClick={() => setMesures((xs) => [...xs, { id: uid(), label: "", valeur: "" }])}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-fern hover:text-pine cursor-pointer"
          >
            <IconPlus size={13} /> Ajouter une mesure
          </button>
        </div>

        {/* tissus */}
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-ink/45 mb-2 flex items-center gap-1.5">
            <IconFabric size={14} className="text-flame" /> Preuve du tissu (photo datée)
          </p>
          <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => ajouterPhotos(e.target.files)} />
          <input ref={galRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => ajouterPhotos(e.target.files)} />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => camRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-ink text-paper px-4 py-2.5 text-sm font-bold hover:bg-pine cursor-pointer active:scale-95 transition-transform"
            >
              <IconCamera size={16} className="text-goldbright" /> Photographier
            </button>
            <button
              onClick={() => galRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink/15 px-4 py-2.5 text-sm font-bold hover:border-ink/40 cursor-pointer active:scale-95 transition-transform"
            >
              <IconPlus size={14} /> Galerie
            </button>
          </div>
          {busy && <p className="mt-2 font-mono text-xs text-ink/50">Compression des photos…</p>}
          {tissus.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {tissus.map((t) => (
                <div key={t.id} className="relative group animate-pop">
                  <img src={t.src} alt="Tissu" className="w-full aspect-square object-cover rounded-lg border border-ink/10" />
                  <button
                    onClick={() => setTissus((xs) => xs.filter((x) => x.id !== t.id))}
                    className="absolute top-1 right-1 grid place-items-center size-6 rounded-full bg-ink/80 text-paper opacity-0 group-hover:opacity-100 cursor-pointer"
                    aria-label="Retirer"
                  >
                    <IconX size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-ink/45">La photo est compressée et datée : elle servira de preuve à la livraison.</p>
        </div>

        {/* note */}
        <div className="md:col-span-2">
          <textarea
            className={`${inputCls} min-h-[70px] resize-y`}
            placeholder="Note libre — ex : broderie or au col, cliente pressée, bouton de rechange…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>

      <div className="sticky bottom-0 bg-card/95 backdrop-blur border-t border-dashed border-ink/15 px-6 md:px-8 py-4 flex flex-wrap items-center gap-3">
        {err && <p className="w-full text-sm font-semibold text-flame">{err}</p>}
        <Btn variant="ghost" onClick={onClose}>Annuler</Btn>
        <Btn onClick={enregistrer} className="flex-1 min-w-[220px] !py-3.5">
          Enregistrer la commande
        </Btn>
      </div>
    </Modal>
  );
}
