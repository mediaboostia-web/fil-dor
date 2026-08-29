import React from "react";
import { Scissors, Phone, Mail, MapPin } from "lucide-react";
import { fmtF, fmtDate } from "@/frontend/lib/utils";

export interface InvoiceDocumentProps {
  mode: "recu" | "facture";
  numero: string;
  dateEmission: string;
  atelier: {
    nom: string;
    adresse?: string | null;
    telephone?: string | null;
  };
  tailleurNom?: string | null;
  contactEmail?: string | null;
  client?: {
    nom?: string | null;
    telephone?: string | null;
  } | null;
  ligne: {
    titre: string;
    sousTitre?: string | null;
  };
  montantTotal: number;
  montantPaye: number;
  soldeRestant: number;
  printAreaId?: string;
}

export function InvoiceDocument({
  mode,
  numero,
  dateEmission,
  atelier,
  tailleurNom,
  contactEmail,
  client,
  ligne,
  montantTotal,
  montantPaye,
  soldeRestant,
  printAreaId = "printable-invoice",
}: InvoiceDocumentProps) {
  const titre = mode === "recu" ? "REÇU" : "FACTURE";
  const libellePaye = mode === "recu" ? "Acompte Versé" : "Montant Payé";
  const telephoneAffiche = atelier.telephone || "Téléphone non renseigné";
  const adresseAffichee = atelier.adresse || "Adresse non renseignée";

  return (
    <div
      id={printAreaId}
      className="bg-white rounded-xl border border-[#ece4cf] shadow-sm p-8 sm:p-10 space-y-7 text-[#10251d] font-sans"
    >
      {/* 1. EN-TÊTE SUPÉRIEUR AVEC LOGO & TITRE */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b-2 border-[#163a2c]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#163a2c] flex items-center justify-center text-[#f2b33d] shadow-sm font-bold">
              <Scissors className="w-5 h-5 rotate-45 text-[#f2b33d]" />
            </div>
            <div>
              <h2 className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#163a2c] uppercase">
                {atelier.nom}
              </h2>
              <p className="text-xs font-semibold text-[#d89b2f] tracking-wide uppercase">
                Atelier de Haute Couture &amp; Confection
              </p>
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right space-y-1">
          <span className="font-black text-3xl tracking-tight text-[#163a2c] block">{titre}</span>
          <p className="text-xs font-mono font-bold text-[#10251d]">
            RÉF : <span className="bg-[#f6f1e4] px-2 py-0.5 rounded">{numero}</span>
          </p>
          <p className="text-xs text-[#10251d]/70 font-medium">
            Date d'émission : <span className="font-bold">{fmtDate(dateEmission)}</span>
          </p>
        </div>
      </div>

      {/* 2. BANDEAU METADATA : TOTAL DÛ | COORDONNÉES ATELIER | CLIENT */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <div className="p-4 rounded-xl bg-[#f8f6f0] border border-[#ece4cf] space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10251d]/60 block">
            SOLDE DÛ
          </span>
          <p className="text-xl font-extrabold text-[#163a2c]">
            {soldeRestant > 0 ? fmtF(soldeRestant) : "RÉGLÉ ✓"}
          </p>
          <p className="text-[10px] text-[#10251d]/50">Total confection : {fmtF(montantTotal)}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] space-y-1 text-xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10251d]/60 block">
            Émetteur :
          </span>
          <p className="font-bold text-[#10251d]">{atelier.nom}</p>
          {tailleurNom && <p className="text-[11px] text-[#10251d]/70">Tailleur : {tailleurNom}</p>}
          <p className="text-[11px] text-[#10251d]/70">{adresseAffichee}</p>
          <p className="text-[11px] text-[#10251d]/70">{telephoneAffiche}</p>
        </div>

        <div className="p-4 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] space-y-1 text-xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10251d]/60 block">
            {mode === "recu" ? "Client :" : "Facturé à (Client) :"}
          </span>
          <p className="font-extrabold text-sm text-[#10251d]">{client?.nom || "—"}</p>
          <p className="text-[11px] text-[#10251d]/70">{client?.telephone || "—"}</p>
          <p className="text-[10px] text-[#10251d]/50 italic">Client Enregistré</p>
        </div>
      </div>

      {/* 3. TABLEAU DES ARTICLES */}
      <div className="overflow-hidden rounded-xl border border-[#ece4cf]">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#163a2c] text-white print-header-bg">
              <th className="py-3 px-4 font-bold text-center w-12">N°</th>
              <th className="py-3 px-4 font-bold">Description de la Confection &amp; Modèle</th>
              <th className="py-3 px-4 font-bold text-right">Prix Unitaire</th>
              <th className="py-3 px-4 font-bold text-center w-16">Qté</th>
              <th className="py-3 px-4 font-bold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4cf]">
            <tr className="bg-white">
              <td className="py-4 px-4 text-center font-bold text-[#10251d]/50 font-mono">01</td>
              <td className="py-4 px-4">
                <p className="font-extrabold text-sm text-[#10251d]">{ligne.titre || "Confection sur-mesure"}</p>
                {ligne.sousTitre && (
                  <p className="text-[11px] text-[#10251d]/60 font-mono mt-0.5">{ligne.sousTitre}</p>
                )}
              </td>
              <td className="py-4 px-4 text-right font-medium">{fmtF(montantTotal)}</td>
              <td className="py-4 px-4 text-center font-bold">1</td>
              <td className="py-4 px-4 text-right font-extrabold text-sm text-[#10251d]">{fmtF(montantTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 4. MODALITÉS & TOTAUX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-start pt-2">
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] space-y-1.5">
            <span className="font-extrabold text-[11px] uppercase tracking-wider text-[#163a2c] block">
              Modalités de Règlement :
            </span>
            <p className="text-[11px] text-[#10251d]/75 leading-relaxed">
              • <strong>Mobile Money</strong> au <strong>{telephoneAffiche}</strong>
              <br />• <strong>Carte Bancaire &amp; Espèces</strong> : Directement au comptoir de l'Atelier.
            </p>
          </div>

          <div className="pt-2">
            <span className="text-[10px] uppercase font-bold text-[#10251d]/40 block mb-3">
              Signature &amp; Cachet de l'Atelier :
            </span>
            <div className="border-b-2 border-dashed border-[#ece4cf] w-48 h-10 flex items-end">
              <span className="text-[10px] text-[#10251d]/40 font-serif italic pb-1">Direction {atelier.nom}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 text-xs bg-[#fdfbf7] p-5 rounded-xl border border-[#ece4cf]">
          <div className="flex justify-between text-[#10251d]/70 pb-1.5 border-b border-[#ece4cf]/60">
            <span className="font-medium">Sous-Total Brut :</span>
            <span className="font-bold">{fmtF(montantTotal)}</span>
          </div>

          <div className="flex justify-between text-[#2e6b4f] pb-1.5 border-b border-[#ece4cf]/60">
            <span className="font-semibold">{libellePaye} :</span>
            <span className="font-bold">- {fmtF(montantPaye)}</span>
          </div>

          <div className="pt-2">
            <div className="p-3.5 rounded-xl bg-[#163a2c] text-white flex justify-between items-center shadow-sm print-total-bg">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-[#f2b33d] tracking-wider block">
                  SOLDE RESTANT DÛ
                </span>
                <span className="text-xs text-white/80">Net à payer à la livraison</span>
              </div>
              <span className="text-lg font-black text-[#f2b33d]">
                {soldeRestant > 0 ? fmtF(soldeRestant) : "SOLDE ENTIÈREMENT RÉGLÉ ✓"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. PIED DE PAGE */}
      <div className="pt-6 border-t border-[#ece4cf] flex flex-col sm:flex-row items-center justify-between text-[10px] text-[#10251d]/60 gap-2">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1 font-semibold">
            <Phone className="w-3 h-3 text-[#163a2c]" /> {telephoneAffiche}
          </span>
          {contactEmail && (
            <span className="flex items-center gap-1 font-semibold">
              <Mail className="w-3 h-3 text-[#163a2c]" /> {contactEmail}
            </span>
          )}
          <span className="flex items-center gap-1 font-semibold">
            <MapPin className="w-3 h-3 text-[#163a2c]" /> {adresseAffichee}
          </span>
        </div>

        <span className="font-extrabold text-[#163a2c] uppercase tracking-wider">Merci pour votre confiance !</span>
      </div>
    </div>
  );
}
