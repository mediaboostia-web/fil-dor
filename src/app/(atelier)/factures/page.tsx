"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Receipt,
  Search,
  Printer,
  MessageCircle,
  FileSpreadsheet,
  Eye,
  Download,
  Loader2,
  X,
} from "lucide-react";
import { getFactures } from "@/backend/services/factures.service";
import type { Facture } from "@/backend/types/database.types";
import { fmtF, fmtDate, openWhatsApp } from "@/frontend/lib/utils";
import { Modal } from "@/frontend/components/UI";
import { Skeleton, TableRowSkeleton } from "@/frontend/components/Skeleton";
import { CustomDatePicker } from "@/frontend/components/CustomDatePicker";
import { InvoiceDocument } from "@/frontend/components/invoice/InvoiceDocument";
import { exportNodeToPdf } from "@/frontend/lib/pdf";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

export default function FacturesPage() {
  const { showToast } = useToast();
  const { atelierId, atelierNom, atelier, profile } = useCurrentAtelier();

  const [factures, setFactures] = useState<Facture[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [selectedFacture, setSelectedFacture] = useState<Facture | null>(null);
  const [modalPreviewOpen, setModalPreviewOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      if (!atelierId) return;
      try {
        const data = await getFactures(atelierId);
        setFactures(data);
      } catch {
        setFactures([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [atelierId]);

  const handleOpenPreview = (fac: Facture) => {
    setSelectedFacture(fac);
    setModalPreviewOpen(true);
  };

  const handleDirectPrint = (fac: Facture) => {
    setSelectedFacture(fac);
    setModalPreviewOpen(true);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleShareReceiptWhatsApp = (fac: Facture) => {
    const msg = `Bonjour ${fac.client?.nom?.split(" ")[0]} 🧾\nVoici la facture de votre commande chez *${atelierNom}* :\n\n📌 *Facture N° ${fac.numero}*\n👗 Modèle : ${fac.commande?.modele || "Confection sur-mesure"}\n💰 Montant Total : ${fmtF(fac.montant_total)}\n💳 Acompte Versé : ${fmtF(fac.montant_paye)}\n📌 ${fac.solde_restant > 0 ? `Solde Restant à Régler : *${fmtF(fac.solde_restant)}*` : "SOLDE ENTIÈREMENT RÉGLÉ ✓"}\n\nMerci de votre confiance !`;
    openWhatsApp(fac.client?.telephone || "", msg);
  };

  const handleExportCSV = () => {
    if (factures.length === 0) {
      showToast("Aucune facture à exporter", "info");
      return;
    }

    const headers = ["Numero", "Date", "Client", "Telephone", "Modele", "Montant_Total", "Paye", "Reste"];
    const rows = factures.map((f) => [
      f.numero,
      fmtDate(f.cree_le),
      `"${f.client?.nom || ""}"`,
      f.client?.telephone || "",
      `"${f.commande?.modele || ""}"`,
      f.montant_total,
      f.montant_paye,
      f.solde_restant,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `factures_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Export CSV des factures téléchargé !", "success");
  };

  const filtered = factures.filter((f) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      f.numero?.toLowerCase().includes(q) ||
      f.client?.nom?.toLowerCase().includes(q) ||
      f.client?.telephone?.includes(q) ||
      f.commande?.modele?.toLowerCase().includes(q);

    const factureDate = (f.cree_le || "").slice(0, 10);
    const matchDebut = !dateDebut || factureDate >= dateDebut;
    const matchFin = !dateFin || factureDate <= dateFin;

    return matchSearch && matchDebut && matchFin;
  });

  const handleDownloadPdf = async () => {
    if (!invoiceRef.current || !selectedFacture) return;
    setDownloadingPdf(true);
    try {
      await exportNodeToPdf(invoiceRef.current, `facture-${selectedFacture.numero}.pdf`);
    } catch {
      showToast("Impossible de générer le PDF, réessayez.", "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const totalFacture = factures.reduce((s, f) => s + Number(f.montant_total || 0), 0);
  const totalEncaisse = factures.reduce((s, f) => s + Number(f.montant_paye || 0), 0);
  const totalSoldeDu = factures.reduce((s, f) => s + Number(f.solde_restant || 0), 0);

  return (
    <div className="space-y-6">
      {/* En-tête Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
            Factures
          </h1>
          <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
            Émission, prévisualisation haute fidélité et impression de factures certifiées.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="py-2.5 px-3.5 rounded-xl bg-white text-[#10251d] border border-[#ece4cf] font-bold text-xs flex items-center gap-1.5 hover:bg-[#f6f1e4] transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-[#163a2c]" />
            <span>Imprimer la Liste</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98"
          >
            <Download className="w-3.5 h-3.5 text-[#f2b33d]" />
            <span>Télécharger CSV</span>
          </button>
        </div>
      </div>

      {/* 3 Cartes Récapitulatives */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#ece4cf] shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase text-[#10251d]/50 tracking-wider">
            Total Facturé
          </span>
          <p className="text-xl font-extrabold text-[#10251d]">{fmtF(totalFacture)}</p>
          <p className="text-[10px] text-[#10251d]/50">{factures.length} facture(s)</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#ece4cf] shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase text-[#10251d]/50 tracking-wider">
            Total Encaissé
          </span>
          <p className="text-xl font-extrabold text-[#2e6b4f]">{fmtF(totalEncaisse)}</p>
          <p className="text-[10px] text-emerald-800">Acomptes & soldes reçus</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#ece4cf] shadow-sm space-y-1">
          <span className="text-[10px] font-bold uppercase text-[#10251d]/50 tracking-wider">
            Soldes Restants à Recouvrer
          </span>
          <p className="text-xl font-extrabold text-rose-600">{fmtF(totalSoldeDu)}</p>
          <p className="text-[10px] text-rose-600/80">En attente de livraison</p>
        </div>
      </div>

      {/* Recherche & Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10251d]/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par numéro de facture/reçu, nom du client, téléphone ou modèle..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
          />
        </div>
        <div className="w-full sm:w-48">
          <CustomDatePicker value={dateDebut} onChange={setDateDebut} placeholder="Du" />
        </div>
        <div className="w-full sm:w-48">
          <CustomDatePicker value={dateFin} onChange={setDateFin} placeholder="Au" min={dateDebut || undefined} />
        </div>
        {(dateDebut || dateFin) && (
          <button
            onClick={() => {
              setDateDebut("");
              setDateFin("");
            }}
            className="shrink-0 py-2 px-3 rounded-xl border border-[#ece4cf] bg-white text-[#10251d]/60 hover:bg-[#f6f1e4] hover:text-rose-600 transition-colors"
            title="Réinitialiser les dates"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tableau des Factures */}
      <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#ece4cf] text-[11px] font-bold uppercase text-[#10251d]/50 tracking-wider">
              <th className="pb-3">N° Facture</th>
              <th className="pb-3">Date</th>
              <th className="pb-3">Client</th>
              <th className="pb-3">Modèle</th>
              <th className="pb-3">Montant Total</th>
              <th className="pb-3">Payé</th>
              <th className="pb-3">Solde Dû</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4cf]/60">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} cols={8} />)
            ) : filtered.length > 0 ? (
              filtered.map((fac) => (
                <tr key={fac.id} className="hover:bg-[#f9f7f1] transition-colors">
                  <td className="py-3.5 font-mono font-bold text-[#163a2c]">
                    {fac.numero}
                  </td>
                  <td className="py-3.5 text-[#10251d]/60">{fmtDate(fac.cree_le)}</td>
                  <td className="py-3.5">
                    <p className="font-bold text-[#10251d]">{fac.client?.nom}</p>
                    <p className="text-[10px] text-[#10251d]/60">{fac.client?.telephone}</p>
                  </td>
                  <td className="py-3.5 font-medium text-[#10251d] max-w-xs truncate">
                    {fac.commande?.modele}
                  </td>
                  <td className="py-3.5 font-bold text-[#10251d]">{fmtF(fac.montant_total)}</td>
                  <td className="py-3.5 text-[#2e6b4f] font-bold">{fmtF(fac.montant_paye)}</td>
                  <td className="py-3.5">
                    {fac.solde_restant > 0 ? (
                      <span className="text-rose-600 font-bold">{fmtF(fac.solde_restant)}</span>
                    ) : (
                      <span className="text-emerald-700 font-bold">Soldé ✓</span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenPreview(fac)}
                        className="py-1 px-2.5 rounded-lg border border-[#ece4cf] bg-white hover:bg-[#f6f1e4] font-bold text-xs text-[#10251d] flex items-center gap-1 transition-colors shadow-sm"
                        title="Prévisualiser la facture A4"
                      >
                        <Eye className="w-3 h-3 text-[#163a2c]" />
                        <span>Aperçu</span>
                      </button>

                      <button
                        onClick={() => handleDirectPrint(fac)}
                        className="py-1 px-2.5 rounded-lg bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-colors flex items-center gap-1 shadow-sm"
                        title="Imprimer directement"
                      >
                        <Printer className="w-3 h-3 text-[#f2b33d]" />
                        <span>Imprimer</span>
                      </button>

                      <button
                        onClick={() => handleShareReceiptWhatsApp(fac)}
                        className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-emerald-50 text-[#2e6b4f]"
                        title="Partager sur WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-8 text-center text-xs text-[#10251d]/50 italic">
                  {searchTerm ? "Aucune facture trouvée pour cette recherche." : "Aucune facture émise pour le moment."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ========================================================================= */}
      {/* MODAL FACTURE HAUTE FIDÉLITÉ FORMAT A4 (DESIGN PRO CORPORATE) */}
      {/* ========================================================================= */}
      <Modal
        isOpen={modalPreviewOpen}
        onClose={() => setModalPreviewOpen(false)}
        title={`Facture Officielle : ${selectedFacture?.numero}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          {selectedFacture && (
            <div ref={invoiceRef}>
              <InvoiceDocument
                mode="facture"
                numero={selectedFacture.numero}
                dateEmission={selectedFacture.cree_le}
                atelier={{ nom: atelierNom, adresse: atelier?.adresse, telephone: atelier?.telephone }}
                tailleurNom={profile?.nom_complet}
                contactEmail={profile?.email}
                client={{ nom: selectedFacture.client?.nom, telephone: selectedFacture.client?.telephone }}
                ligne={{
                  titre: selectedFacture.commande?.modele || "Confection sur-mesure",
                  sousTitre: `Dossier Commande : ${selectedFacture.commande?.numero || "—"}`,
                }}
                montantTotal={selectedFacture.montant_total}
                montantPaye={selectedFacture.montant_paye}
                soldeRestant={selectedFacture.solde_restant}
              />
            </div>
          )}

          {/* Boutons d'Action du Modal */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="flex-1 py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98 disabled:opacity-60"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#f2b33d]" />
              ) : (
                <Download className="w-4 h-4 text-[#f2b33d]" />
              )}
              <span>{downloadingPdf ? "Génération du PDF..." : "Télécharger le PDF"}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="py-3 px-4 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] font-bold text-xs flex items-center gap-1.5 hover:bg-[#f6f1e4] transition-all shadow-sm"
              title="Imprimer directement"
            >
              <Printer className="w-4 h-4" />
            </button>

            {selectedFacture && (
              <button
                onClick={() => handleShareReceiptWhatsApp(selectedFacture)}
                className="py-3 px-4 rounded-xl bg-[#2e6b4f] text-white font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-800 transition-all shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Envoyer WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
