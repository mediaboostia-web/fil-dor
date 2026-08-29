"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Search,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Calendar,
  DollarSign,
  User,
  Scissors,
  Check,
} from "lucide-react";
import { getDevis, createDevis, updateStatutDevis, convertirDevisEnCommande } from "@/backend/services/devis.service";
import { createClientWithMesures } from "@/backend/services/clients.service";
import type { Devis, StatutDevis } from "@/backend/types/database.types";
import { fmtF, fmtDate, openWhatsApp, waLink } from "@/frontend/lib/utils";
import { DevisBadge, Modal } from "@/frontend/components/UI";
import { CustomDatePicker } from "@/frontend/components/CustomDatePicker";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

export default function DevisPage() {
  const { showToast } = useToast();
  const { atelierId } = useCurrentAtelier();

  const [devisList, setDevisList] = useState<Devis[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal Nouveau Devis
  const [modalNewOpen, setModalNewOpen] = useState(false);
  const [clientNom, setClientNom] = useState("");
  const [clientTel, setClientTel] = useState("");
  const [modele, setModele] = useState("");
  const [montantEstime, setMontantEstime] = useState("");
  const [description, setDescription] = useState("");
  const [dateValidite, setDateValidite] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10)
  );

  // Modal Conversion en Commande
  const [modalConvertOpen, setModalConvertOpen] = useState(false);
  const [selectedDevis, setSelectedDevis] = useState<Devis | null>(null);
  const [dateLivraison, setDateLivraison] = useState(
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10)
  );
  const [acompteMontant, setAcompteMontant] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await getDevis(atelierId);
        if (data.length > 0) {
          setDevisList(data);
        } else {
          setDevisList(getSampleDevis());
        }
      } catch {
        setDevisList(getSampleDevis());
      }
    }
    load();
  }, []);

  function getSampleDevis(): Devis[] {
    return [
      {
        id: "d1",
        atelier_id: atelierId,
        client_id: "c1",
        numero: "DEV-108",
        modele: "Ensemble Robe de Cérémonie & Coiffe perlée",
        description: "Tissu fourni par le client. Broderie main perlage complet.",
        montant_estime: 95000,
        statut: "envoye",
        date_validite: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
        client: {
          id: "c1",
          atelier_id: atelierId,
          nom: "Mariama Ba",
          telephone: "+221 77 555 88 99",
          notes: "",
          cree_le: new Date().toISOString(),
          mis_a_jour_le: new Date().toISOString(),
        },
      },
      {
        id: "d2",
        atelier_id: atelierId,
        client_id: "c2",
        numero: "DEV-109",
        modele: "Pack 5 Tenues Hommes Cortège Mariage",
        description: "Costumes traditionnels sénégalais Bazin brodé.",
        montant_estime: 250000,
        statut: "brouillon",
        date_validite: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10),
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
        client: {
          id: "c2",
          atelier_id: atelierId,
          nom: "Cheikh Tidiane",
          telephone: "+221 78 120 45 00",
          notes: "",
          cree_le: new Date().toISOString(),
          mis_a_jour_le: new Date().toISOString(),
        },
      },
    ];
  }

  const handleCreateDevis = async (e: React.FormEvent) => {
    e.preventDefault();
    const montant = parseFloat(montantEstime);
    if (!clientNom.trim() || !clientTel.trim() || !modele.trim() || isNaN(montant)) {
      showToast("Veuillez remplir tous les champs obligatoires", "error");
      return;
    }

    const numDev = `DEV-${Math.floor(100 + Math.random() * 900)}`;

    const newD: Devis = {
      id: Math.random().toString(),
      atelier_id: atelierId,
      client_id: "c-temp",
      numero: numDev,
      modele,
      description,
      montant_estime: montant,
      statut: "brouillon",
      date_validite: dateValidite,
      cree_le: new Date().toISOString(),
      mis_a_jour_le: new Date().toISOString(),
      client: {
        id: "c-temp",
        atelier_id: atelierId,
        nom: clientNom,
        telephone: clientTel,
        notes: "",
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
    };

    setDevisList([newD, ...devisList]);
    setModalNewOpen(false);
    setClientNom("");
    setClientTel("");
    setModele("");
    setMontantEstime("");
    setDescription("");
    showToast(`Devis ${numDev} créé !`, "success");

    try {
      const c = await createClientWithMesures(atelierId, clientNom, clientTel);
      await createDevis(atelierId, c?.id || "c-temp", {
        numero: numDev,
        modele,
        description,
        montant_estime: montant,
        date_validite: dateValidite,
      });
    } catch {}
  };

  const handleConvertir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevis) return;

    const acompte = parseFloat(acompteMontant) || 0;

    setDevisList((prev) =>
      prev.map((d) => (d.id === selectedDevis.id ? { ...d, statut: "converti" } : d))
    );
    setModalConvertOpen(false);
    showToast(`Devis ${selectedDevis.numero} converti en commande active !`, "success");

    try {
      await convertirDevisEnCommande(selectedDevis.id, atelierId, dateLivraison, {
        montant: acompte,
        mode: "Mobile Money",
      });
    } catch {}
  };

  const handleShareWhatsApp = (devis: Devis) => {
    const msg = `Bonjour ${devis.client?.nom?.split(" ")[0]} 👋\nVoici l'estimation pour votre tenue chez *Atelier Fil d'Or* :\n\n📌 *Devis ${devis.numero}*\n👗 Modèle : ${devis.modele}\n💰 Montant estimé : *${fmtF(devis.montant_estime)}*\n📅 Offre valable jusqu'au : ${fmtDate(devis.date_validite || "")}\n\nPour valider la confection et bloquer la date de livraison, merci de nous confirmer avec le versement de l'acompte.\nÀ très vite !`;
    openWhatsApp(devis.client?.telephone || "", msg);
    updateStatutDevis(devis.id, atelierId, "envoye");
  };

  const filtered = devisList.filter(
    (d) =>
      d.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.modele.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.client?.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Titre & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl md:text-3xl text-[#10251d] tracking-tight">
            Devis & Estimations
          </h1>
          <p className="text-sm text-[#10251d]/70 mt-0.5">
            Proposez des devis chiffrés à vos clients et convertissez-les en commandes en 1 clic.
          </p>
        </div>

        <button
          onClick={() => setModalNewOpen(true)}
          className="py-2.5 px-4 rounded-xl bg-[#163a2c] text-[#f6f1e4] font-bold text-xs flex items-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md active:scale-98"
        >
          <Plus className="w-4 h-4 text-[#f2b33d]" />
          <span>Créer un Devis</span>
        </button>
      </div>

      {/* Barre de Recherche */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10251d]/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher par n° devis, modèle ou nom du client..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#ece4cf] bg-[#fffdf4] text-[#10251d] text-sm focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
        />
      </div>

      {/* Liste des Devis */}
      <div className="bg-[#fffdf4] rounded-3xl p-6 border border-[#ece4cf] shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#ece4cf] text-xs font-bold uppercase text-[#10251d]/50 tracking-wider">
              <th className="pb-3">N° Devis</th>
              <th className="pb-3">Client</th>
              <th className="pb-3">Modèle / Prestation</th>
              <th className="pb-3">Montant Estimé</th>
              <th className="pb-3">Validité</th>
              <th className="pb-3">Statut</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4cf]/60">
            {filtered.map((devis) => (
              <tr key={devis.id} className="hover:bg-[#f6f1e4]/50 transition-colors">
                <td className="py-4 font-mono font-bold text-[#163a2c]">{devis.numero}</td>
                <td className="py-4">
                  <p className="font-bold text-[#10251d]">{devis.client?.nom}</p>
                  <p className="text-xs text-[#10251d]/60">{devis.client?.telephone}</p>
                </td>
                <td className="py-4 font-medium text-[#10251d] max-w-xs">
                  <p className="truncate">{devis.modele}</p>
                  {devis.description && (
                    <p className="text-xs text-[#10251d]/60 truncate">{devis.description}</p>
                  )}
                </td>
                <td className="py-4 font-bold text-base text-[#163a2c]">
                  {fmtF(devis.montant_estime)}
                </td>
                <td className="py-4 text-xs text-[#10251d]/70">
                  {fmtDate(devis.date_validite || "")}
                </td>
                <td className="py-4">
                  <DevisBadge statut={devis.statut} />
                </td>
                <td className="py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleShareWhatsApp(devis)}
                      className="py-1.5 px-3 rounded-lg bg-emerald-100 text-[#2e6b4f] hover:bg-emerald-200 font-bold text-xs flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    {devis.statut !== "converti" && (
                      <button
                        onClick={() => {
                          setSelectedDevis(devis);
                          setModalConvertOpen(true);
                        }}
                        className="py-1.5 px-3 rounded-lg bg-[#163a2c] text-white hover:bg-[#1f4a38] font-bold text-xs flex items-center gap-1"
                      >
                        <Scissors className="w-3.5 h-3.5 text-[#f2b33d]" />
                        <span>Convertir</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Nouveau Devis */}
      <Modal
        isOpen={modalNewOpen}
        onClose={() => setModalNewOpen(false)}
        title="Créer une Estimation / Devis"
      >
        <form onSubmit={handleCreateDevis} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Nom du Client *
            </label>
            <input
              type="text"
              required
              value={clientNom}
              onChange={(e) => setClientNom(e.target.value)}
              placeholder="Ex : Mariama Ba"
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Téléphone WhatsApp *
            </label>
            <input
              type="tel"
              required
              value={clientTel}
              onChange={(e) => setClientTel(e.target.value)}
              placeholder="+221 77 000 00 00"
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Modèle / Tenue *
            </label>
            <input
              type="text"
              required
              value={modele}
              onChange={(e) => setModele(e.target.value)}
              placeholder="Ex : Robe de Cérémonie en Soie Perlée"
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Montant Estimé (FCFA) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={montantEstime}
                onChange={(e) => setMontantEstime(e.target.value)}
                placeholder="Ex : 75000"
                className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Valable jusqu'au
              </label>
              <CustomDatePicker value={dateValidite} onChange={setDateValidite} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Détails & Prestations incluses
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fourniture de tissu, broderies, délais..."
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#163a2c] text-[#f6f1e4] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md"
          >
            <CheckCircle2 className="w-4 h-4 text-[#f2b33d]" />
            <span>Enregistrer le Devis</span>
          </button>
        </form>
      </Modal>

      {/* Modal Conversion */}
      <Modal
        isOpen={modalConvertOpen}
        onClose={() => setModalConvertOpen(false)}
        title={`Convertir ${selectedDevis?.numero} en Commande`}
      >
        <form onSubmit={handleConvertir} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[#f6f1e4] border border-[#ece4cf]">
            <p className="font-bold text-sm text-[#10251d]">{selectedDevis?.modele}</p>
            <p className="text-xs text-[#2e6b4f] font-bold mt-1">
              Montant : {fmtF(selectedDevis?.montant_estime || 0)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Date de Livraison Prévue *
            </label>
            <CustomDatePicker value={dateLivraison} onChange={setDateLivraison} />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Acompte Reçu (Optionnel)
            </label>
            <input
              type="number"
              min={0}
              max={selectedDevis?.montant_estime}
              value={acompteMontant}
              onChange={(e) => setAcompteMontant(e.target.value)}
              placeholder="Ex : 30000"
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-sm font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#163a2c] text-[#f6f1e4] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md"
          >
            <Scissors className="w-4 h-4 text-[#f2b33d]" />
            <span>Lancer la Commande de Confection</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
