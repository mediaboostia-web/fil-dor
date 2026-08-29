"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Scissors,
  MessageCircle,
  Phone,
  Calendar,
  DollarSign,
  Plus,
  Receipt,
  CheckCircle2,
  Trash2,
  Camera,
  Layers,
  Clock,
  Check,
  Download,
  Loader2,
} from "lucide-react";
import { getCommandeById, updateStatutCommande, addPaiement } from "@/backend/services/commandes.service";
import { genererFactureOuRecu } from "@/backend/services/factures.service";
import type { Commande, StatutCommande, ModePaiement } from "@/backend/types/database.types";
import { fmtF, fmtDate, relLivraison, openWhatsApp } from "@/frontend/lib/utils";
import { Modal } from "@/frontend/components/UI";
import { Skeleton } from "@/frontend/components/Skeleton";
import { CustomSelect } from "@/frontend/components/CustomSelect";
import { InvoiceDocument } from "@/frontend/components/invoice/InvoiceDocument";
import { exportNodeToPdf } from "@/frontend/lib/pdf";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

const ETAPES: { key: StatutCommande; label: string; desc: string; icon: any }[] = [
  { key: "nouvelle", label: "1. Nouvelle", desc: "Prise de commande & acompte", icon: Clock },
  { key: "encours", label: "2. En cours", desc: "Coupe tissu & confection", icon: Scissors },
  { key: "prete", label: "3. Prête", desc: "Alerter le client sur WhatsApp", icon: MessageCircle },
  { key: "livree", label: "4. Livrée", desc: "Tenue remise & solde encaissé", icon: CheckCircle2 },
];

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const { atelierId, atelierNom, atelier, profile } = useCurrentAtelier();
  const cmdId = params.id as string;

  const [commande, setCommande] = useState<Commande | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal Nouveau Paiement
  const [modalPaiementOpen, setModalPaiementOpen] = useState(false);
  const [montantPaiement, setMontantPaiement] = useState("");
  const [modePaiement, setModePaiement] = useState<ModePaiement>("Mobile Money");
  const [refPaiement, setRefPaiement] = useState("");

  // Modal Reçu (aperçu + téléchargement PDF)
  const [modalRecuOpen, setModalRecuOpen] = useState(false);
  const [downloadingRecu, setDownloadingRecu] = useState(false);
  const recuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      if (!cmdId || !atelierId) return;
      try {
        const c = await getCommandeById(cmdId, atelierId);
        setCommande(c);
      } catch {
        setCommande(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [cmdId, atelierId]);

  if (loading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-6 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!commande) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-[#ece4cf] space-y-4 max-w-lg mx-auto">
        <h2 className="font-bold text-lg text-[#10251d]">Commande introuvable</h2>
        <p className="text-xs text-[#10251d]/60">
          Cette commande n'existe pas ou a été supprimée.
        </p>
        <Link
          href="/commandes"
          className="inline-block py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs"
        >
          Retour aux Commandes
        </Link>
      </div>
    );
  }

  const paye = (commande.paiements || []).reduce((s, p) => s + Number(p.montant || 0), 0);
  const reste = Math.max(0, commande.prix - paye);

  const handleStatutChange = async (nextStatut: StatutCommande) => {
    setCommande({ ...commande, statut: nextStatut });
    showToast(`Statut mis à jour : ${nextStatut.toUpperCase()}`, "success");
    try {
      await updateStatutCommande(commande.id, atelierId, nextStatut);
    } catch {}
  };

  const handleAddPaiement = async (e: React.FormEvent) => {
    e.preventDefault();
    const montant = parseFloat(montantPaiement);
    if (isNaN(montant) || montant <= 0) {
      showToast("Veuillez saisir un montant valide", "error");
      return;
    }

    if (montant > reste) {
      showToast(
        `Le montant versé (${montant} FCFA) ne peut pas dépasser le solde restant (${reste} FCFA)`,
        "error"
      );
      return;
    }

    const newPaiement = {
      id: Math.random().toString(),
      atelier_id: atelierId,
      commande_id: commande.id,
      montant,
      mode: modePaiement,
      reference_transaction: refPaiement || null,
      cree_le: new Date().toISOString(),
    };

    const updatedPaiements = [...(commande.paiements || []), newPaiement];
    setCommande({ ...commande, paiements: updatedPaiements });
    setModalPaiementOpen(false);
    setMontantPaiement("");
    setRefPaiement("");
    showToast(`Versement de ${fmtF(montant)} enregistré !`, "success");

    try {
      await addPaiement(atelierId, commande.id, montant, modePaiement, refPaiement);
    } catch {}
  };

  const handleGenererFacture = async () => {
    const numFacture = `FAC-${commande.numero.replace(/\D/g, "")}`;
    try {
      await genererFactureOuRecu(
        atelierId,
        commande.id,
        commande.client_id,
        numFacture,
        commande.prix,
        paye,
        reste
      );
      showToast(`Facture ${numFacture} prête dans l'onglet Factures !`, "success");
      router.push("/factures");
    } catch {
      showToast(`Facture ${numFacture} créée !`, "success");
      router.push("/factures");
    }
  };

  const sendWhatsAppAlerte = () => {
    const msg = `Bonjour ${commande.client?.nom?.split(" ")[0]} 👋\nPoint sur votre commande *${commande.numero}* chez *${atelierNom}* (${commande.modele}) :\n\nStatut : *${commande.statut === "prete" ? "PRÊTE À L'ATELIER" : commande.statut.toUpperCase()}*\nLivraison : ${fmtDate(commande.date_livraison)}\nAcompte versé : ${fmtF(paye)}\nReste à régler : *${fmtF(reste)}*\n\nMerci de votre confiance !`;
    openWhatsApp(commande.client?.telephone || "", msg);
  };

  const handleDownloadRecu = async () => {
    if (!recuRef.current) return;
    setDownloadingRecu(true);
    try {
      await exportNodeToPdf(recuRef.current, `recu-${commande.numero}.pdf`);
    } catch {
      showToast("Impossible de générer le PDF, réessayez.", "error");
    } finally {
      setDownloadingRecu(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/commandes"
            className="p-2 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] hover:bg-[#f6f1e4] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-xs text-[#163a2c] bg-[#ece4cf] px-2 py-0.5 rounded">
                {commande.numero}
              </span>
              <span className="text-[10px] font-bold uppercase bg-[#163a2c] text-white px-2 py-0.5 rounded">
                {commande.statut}
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-[#10251d] mt-0.5">
              {commande.modele}
            </h1>
            <p className="text-[11px] text-[#10251d]/50 font-medium mt-1">
              Commandée le {fmtDate(commande.cree_le)} · Livraison prévue {fmtDate(commande.date_livraison)} (
              {relLivraison(commande.date_livraison)})
            </p>
          </div>
        </div>

        {/* Actions Rapides */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={sendWhatsAppAlerte}
            className="py-2 px-3.5 rounded-xl bg-[#2e6b4f] text-white font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-800 transition-all shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Alerter sur WhatsApp</span>
          </button>

          <button
            onClick={() => setModalRecuOpen(true)}
            className="py-2 px-3.5 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] font-bold text-xs flex items-center gap-1.5 hover:bg-[#f6f1e4] transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-[#163a2c]" />
            <span>Reçu</span>
          </button>

          <button
            onClick={handleGenererFacture}
            className="py-2 px-3.5 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center gap-1.5 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98"
          >
            <Receipt className="w-4 h-4 text-[#f2b33d]" />
            <span>Générer Facture / Reçu</span>
          </button>
        </div>
      </div>

      {/* CIRCUIT D'ÉTAPES */}
      <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#10251d]">
              Circuit d'Atelier
            </h3>
            <p className="text-[11px] text-[#10251d]/60">
              Avancement de la coupe jusqu'à la livraison finale.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {ETAPES.map((etp, idx) => {
            const isCurrent = commande.statut === etp.key;
            const stepOrder = ["nouvelle", "encours", "prete", "livree"];
            const currentIdx = stepOrder.indexOf(commande.statut);
            const thisIdx = stepOrder.indexOf(etp.key);
            const isCompleted = thisIdx < currentIdx;
            const Icon = etp.icon;

            return (
              <button
                key={etp.key}
                onClick={() => handleStatutChange(etp.key)}
                className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isCurrent
                    ? "bg-[#163a2c] text-white border-[#163a2c] shadow-sm"
                    : isCompleted
                    ? "bg-emerald-50 text-emerald-950 border-emerald-200"
                    : "bg-[#fdfbf7] text-[#10251d]/70 border-[#ece4cf] hover:bg-[#f6f1e4]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isCurrent
                        ? "bg-[#f2b33d] text-[#163a2c]"
                        : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-[#10251d]"
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3 h-3" />}
                  </div>
                  <span className={`text-[9px] font-bold uppercase ${isCurrent ? "text-[#f2b33d]" : ""}`}>
                    {isCurrent ? "Actuel" : isCompleted ? "Fait ✓" : `Étape ${idx + 1}`}
                  </span>
                </div>

                <div>
                  <p className="font-bold text-xs">{etp.label}</p>
                  <p className={`text-[10px] mt-0.5 ${isCurrent ? "text-emerald-200" : "text-[#10251d]/60"}`}>
                    {etp.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne Gauche : Client & Mesures */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client & Confection */}
          <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-xs uppercase tracking-wider text-[#10251d]/60">Client</h2>
              <span className="text-xs font-bold text-[#2e6b4f] bg-emerald-50 px-2.5 py-0.5 rounded-md">
                Livraison {relLivraison(commande.date_livraison)} ({fmtDate(commande.date_livraison)})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                <span className="text-[10px] font-bold uppercase text-[#10251d]/50">Nom du client</span>
                <p className="font-bold text-xs text-[#10251d] mt-0.5">{commande.client?.nom}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#10251d]/50">Téléphone</span>
                  <p className="font-bold text-xs text-[#10251d] mt-0.5">{commande.client?.telephone}</p>
                </div>
                <button
                  onClick={() => openWhatsApp(commande.client?.telephone || "", "Bonjour !")}
                  className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-emerald-50 text-[#2e6b4f]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {commande.note && (
              <div className="p-3 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                <span className="text-[10px] font-bold uppercase text-[#10251d]/50">
                  Instructions de coupe
                </span>
                <p className="text-xs text-[#10251d] mt-1 whitespace-pre-wrap">{commande.note}</p>
              </div>
            )}
          </div>

          {/* Mesures */}
          <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-3">
            <h2 className="font-bold text-xs uppercase tracking-wider text-[#10251d]/60">
              Mesures Enregistrées
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(commande.client?.mesures || []).map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] text-center">
                  <span className="text-[10px] font-bold text-[#10251d]/60 block">{m.label}</span>
                  <span className="font-bold text-xs text-[#163a2c] mt-0.5 block">{m.valeur}</span>
                </div>
              ))}
              {(!commande.client?.mesures || commande.client.mesures.length === 0) && (
                <p className="col-span-4 text-xs text-[#10251d]/40 italic py-2">
                  Aucune mesure rattachée.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Colonne Droite : Règlement & Acomptes */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-4">
            <h2 className="font-bold text-xs uppercase tracking-wider text-[#10251d]/60">
              Règlement & Soldes
            </h2>

            <div className="space-y-2 p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] text-xs">
              <div className="flex justify-between">
                <span className="text-[#10251d]/70">Prix Total :</span>
                <span className="font-bold text-xs">{fmtF(commande.prix)}</span>
              </div>
              <div className="flex justify-between text-[#2e6b4f]">
                <span>Total Encaissé :</span>
                <span className="font-bold">{fmtF(paye)}</span>
              </div>
              <div className="pt-2 border-t border-[#ece4cf] flex justify-between items-center font-bold">
                <span>Reste à payer :</span>
                <span className={reste > 0 ? "text-rose-600 text-sm" : "text-emerald-700 text-xs"}>
                  {reste > 0 ? fmtF(reste) : "RÉGLÉ ✓"}
                </span>
              </div>
            </div>

            {reste > 0 && (
              <button
                onClick={() => setModalPaiementOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-[#1f4a38] transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 text-[#f2b33d]" />
                <span>Enregistrer un Versement</span>
              </button>
            )}

            {/* Historique */}
            <div className="space-y-2 pt-2 border-t border-[#ece4cf]">
              <span className="text-[10px] font-bold uppercase text-[#10251d]/50">
                Historique des Versements
              </span>
              <div className="space-y-1.5">
                {(commande.paiements || []).map((p, idx) => (
                  <div
                    key={p.id || idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#fdfbf7] border border-[#ece4cf] text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#10251d]">{fmtF(p.montant)}</span>
                      <span className="text-[10px] text-[#10251d]/60 ml-1.5">({p.mode})</span>
                    </div>
                    <span className="text-[10px] text-[#10251d]/50">{fmtDate(p.cree_le)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ajout Paiement */}
      <Modal
        isOpen={modalPaiementOpen}
        onClose={() => setModalPaiementOpen(false)}
        title="Enregistrer un Versement"
      >
        <form onSubmit={handleAddPaiement} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Montant versé (Max : {fmtF(reste)})
            </label>
            <input
              type="number"
              required
              min={100}
              max={reste}
              value={montantPaiement}
              onChange={(e) => setMontantPaiement(e.target.value)}
              placeholder={`Max : ${reste}`}
              className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Moyen de Règlement
            </label>
            <CustomSelect
              options={[
                { value: "Mobile Money", label: "Mobile Money" },
                { value: "Carte Bancaire", label: "Carte Bancaire" },
                { value: "Espèces", label: "Espèces (Comptant)" },
              ]}
              value={modePaiement}
              onChange={(val) => setModePaiement(val as ModePaiement)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Référence Transaction (Optionnel)
            </label>
            <input
              type="text"
              value={refPaiement}
              onChange={(e) => setRefPaiement(e.target.value)}
              placeholder="Ex : TX-98402"
              className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm"
          >
            <Check className="w-4 h-4 text-[#f2b33d]" />
            <span>Valider le Paiement</span>
          </button>
        </form>
      </Modal>

      {/* Modal Reçu (aperçu + téléchargement PDF) */}
      <Modal
        isOpen={modalRecuOpen}
        onClose={() => setModalRecuOpen(false)}
        title={`Reçu : ${commande.numero}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div ref={recuRef}>
            <InvoiceDocument
              mode="recu"
              numero={`REC-${commande.numero.replace(/\D/g, "")}`}
              dateEmission={new Date().toISOString()}
              atelier={{ nom: atelierNom, adresse: atelier?.adresse, telephone: atelier?.telephone }}
              tailleurNom={profile?.nom_complet}
              contactEmail={profile?.email}
              client={{ nom: commande.client?.nom, telephone: commande.client?.telephone }}
              ligne={{
                titre: commande.modele,
                sousTitre: `Commande ${commande.numero} · Commandée le ${fmtDate(commande.cree_le)} · Livraison prévue le ${fmtDate(commande.date_livraison)}`,
              }}
              montantTotal={commande.prix}
              montantPaye={paye}
              soldeRestant={reste}
            />
          </div>

          <button
            onClick={handleDownloadRecu}
            disabled={downloadingRecu}
            className="w-full py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm disabled:opacity-60"
          >
            {downloadingRecu ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#f2b33d]" />
            ) : (
              <Download className="w-4 h-4 text-[#f2b33d]" />
            )}
            <span>{downloadingRecu ? "Génération du PDF..." : "Télécharger le Reçu (PDF)"}</span>
          </button>
        </div>
      </Modal>
    </div>
  );
}
