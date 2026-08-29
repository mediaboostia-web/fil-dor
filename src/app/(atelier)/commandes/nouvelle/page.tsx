"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Scissors,
  Camera,
  User,
  Phone,
  DollarSign,
  Calendar,
  Layers,
  Plus,
  CheckCircle2,
  Trash2,
  Loader2,
  Search,
  Check,
} from "lucide-react";
import { createCommande } from "@/backend/services/commandes.service";
import { getClients, createClientWithMesures } from "@/backend/services/clients.service";
import type { Client, ModePaiement } from "@/backend/types/database.types";
import { compressImage, fmtF } from "@/frontend/lib/utils";
import { CustomSelect } from "@/frontend/components/CustomSelect";
import { CustomDatePicker } from "@/frontend/components/CustomDatePicker";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

const DEFAULT_MESURES = [
  "Poitrine",
  "Taille",
  "Hanches",
  "Épaules",
  "Longueur tenue",
  "Longueur manche",
  "Tour de bras",
  "Encolure",
];

const todayISO = new Date().toISOString().slice(0, 10);

export default function NewOrderPage() {
  return (
    <Suspense fallback={null}>
      <NewOrderForm />
    </Suspense>
  );
}

function NewOrderForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { atelierId } = useCurrentAtelier();

  const [loading, setLoading] = useState(false);
  const [existingClients, setExistingClients] = useState<Client[]>([]);

  // Mode Client : 'existing' | 'new'
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [clientSearch, setClientSearch] = useState("");

  // Données Client
  const [clientNom, setClientNom] = useState("");
  const [clientTel, setClientTel] = useState("");

  // Commande
  const [modele, setModele] = useState("");
  const [prix, setPrix] = useState("");
  const [dateLivraison, setDateLivraison] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");

  // Acompte (Strictement <= Prix)
  const [acompteMontant, setAcompteMontant] = useState("");
  const [acompteMode, setAcompteMode] = useState<ModePaiement>("Mobile Money");

  // Mesures
  const [mesures, setMesures] = useState<Array<{ label: string; valeur: string }>>(
    DEFAULT_MESURES.map((label) => ({ label, valeur: "" }))
  );

  // Photos
  const [photos, setPhotos] = useState<Array<{ url: string; label: string }>>([]);

  // Charger les clients réels
  useEffect(() => {
    async function loadClients() {
      if (!atelierId) return;
      try {
        const list = await getClients(atelierId);
        setExistingClients(list);

        const paramId = searchParams.get("clientId");
        if (paramId) {
          const match = list.find((c) => c.id === paramId);
          if (match) {
            selectClient(match);
          }
        }
      } catch {}
    }
    loadClients();
  }, [atelierId]);

  const selectClient = (c: Client) => {
    setSelectedClientId(c.id);
    setClientNom(c.nom);
    setClientTel(c.telephone);
    setClientMode("existing");

    const savedMesures = c.mesures || [];
    const merged = DEFAULT_MESURES.map((label) => {
      const match = savedMesures.find((m) => m.label.toLowerCase() === label.toLowerCase());
      return { label, valeur: match ? match.valeur : "" };
    });

    savedMesures.forEach((sm) => {
      if (!merged.some((m) => m.label.toLowerCase() === sm.label.toLowerCase())) {
        merged.push({ label: sm.label, valeur: sm.valeur });
      }
    });

    setMesures(merged);
    showToast(`Client ${c.nom} et ses mesures chargés !`, "info");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const compressedBase64 = await compressImage(file);
        setPhotos((prev) => [
          ...prev,
          { url: compressedBase64, label: file.name.replace(/\.[^/.]+$/, "") },
        ]);
      }
      showToast("Photo de tissu compressée et attachée !", "success");
    } catch {
      showToast("Erreur de compression d'image", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientNom.trim() || !clientTel.trim() || !modele.trim() || !prix) {
      showToast("Veuillez remplir tous les champs obligatoires", "error");
      return;
    }

    const prixTotal = parseFloat(prix);
    if (isNaN(prixTotal) || prixTotal < 0) {
      showToast("Veuillez saisir un prix valide", "error");
      return;
    }

    // Validation stricte : Acompte <= Prix Total
    const acompteVal = parseFloat(acompteMontant || "0");
    if (acompteVal > prixTotal) {
      showToast(
        `L'acompte (${acompteVal} FCFA) ne peut pas dépasser le prix total (${prixTotal} FCFA)`,
        "error"
      );
      return;
    }

    setLoading(true);

    try {
      let finalClientId = selectedClientId;

      // Si nouveau client, le créer en base avec ses mesures
      if (clientMode === "new" || !finalClientId) {
        const newC = await createClientWithMesures(
          atelierId,
          clientNom,
          clientTel,
          "",
          mesures.filter((m) => m.valeur && m.valeur.trim() !== "")
        );
        finalClientId = newC?.id || "";
      }

      const numCmd = `CMD-${Math.floor(1000 + Math.random() * 9000)}`;

      await createCommande(atelierId, finalClientId, {
        numero: numCmd,
        modele,
        prix: prixTotal,
        date_livraison: dateLivraison,
        note,
        acompte:
          acompteVal > 0
            ? {
                montant: acompteVal,
                mode: acompteMode,
              }
            : undefined,
        photos,
      });

      showToast(`Commande ${numCmd} enregistrée avec succès !`, "success");
      router.push("/commandes");
    } catch (err: any) {
      showToast(err.message || "Erreur lors de la création de la commande", "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredExisting = existingClients.filter(
    (c) =>
      c.nom.toLowerCase().includes(clientSearch.toLowerCase()) ||
      c.telephone.includes(clientSearch)
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Retour & Titre */}
      <div className="flex items-center gap-3">
        <Link
          href="/commandes"
          className="p-2 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] hover:bg-[#f6f1e4] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
            Prise de Commande
          </h1>
          <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
            Sélectionnez un client enregistré ou créez un nouveau profil pour lancer la coupe.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Sélection ou Création Client */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ece4cf] pb-3">
            <h2 className="font-bold text-sm text-[#10251d] flex items-center gap-2">
              <User className="w-4 h-4 text-[#163a2c]" />
              <span>1. Client & Modèle</span>
            </h2>

            {/* Sélecteur Mode Client */}
            <div className="flex items-center bg-[#f6f1e4] p-1 rounded-xl border border-[#ece4cf]">
              <button
                type="button"
                onClick={() => setClientMode("existing")}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  clientMode === "existing"
                    ? "bg-[#163a2c] text-white shadow-sm"
                    : "text-[#10251d]/70 hover:text-[#10251d]"
                }`}
              >
                Client existant ({existingClients.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setClientMode("new");
                  setSelectedClientId("");
                  setClientNom("");
                  setClientTel("");
                  setMesures(DEFAULT_MESURES.map((label) => ({ label, valeur: "" })));
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                  clientMode === "new"
                    ? "bg-[#163a2c] text-white shadow-sm"
                    : "text-[#10251d]/70 hover:text-[#10251d]"
                }`}
              >
                + Nouveau client
              </button>
            </div>
          </div>

          {/* Choix Client Existant */}
          {clientMode === "existing" ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-[#10251d]/70">
                Rechercher un client dans votre carnet
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10251d]/40" />
                <input
                  type="text"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Tapez un nom ou numéro de téléphone..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                />
              </div>

              {existingClients.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto pr-1">
                  {filteredExisting.map((c) => {
                    const isSelected = selectedClientId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectClient(c)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-[#163a2c] text-white border-[#163a2c] shadow-sm"
                            : "bg-white border-[#ece4cf] hover:bg-[#fdfbf7] text-[#10251d]"
                        }`}
                      >
                        <div className="truncate pr-2">
                          <p className="font-bold text-xs truncate">{c.nom}</p>
                          <p className={`text-[11px] ${isSelected ? "text-emerald-200" : "text-[#10251d]/60"}`}>
                            {c.telephone}
                          </p>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#f2b33d] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#10251d]/50 italic py-2">
                  Aucun client enregistré. Basculez sur "+ Nouveau client" pour créer le premier !
                </p>
              )}

              {selectedClientId && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-950 font-bold">
                  <span>Client sélectionné : {clientNom} ({clientTel})</span>
                  <span className="text-[11px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    Mesures chargées ✓
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                  Nom complet du nouveau client *
                </label>
                <input
                  type="text"
                  required
                  value={clientNom}
                  onChange={(e) => setClientNom(e.target.value)}
                  placeholder="Ex : Fatou Ndiaye"
                  className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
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
                  placeholder="Ex : +221 77 123 45 67"
                  className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                />
              </div>
            </div>
          )}

          {/* Modèle & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#ece4cf]">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Modèle / Tenue à confectionner *
              </label>
              <input
                type="text"
                required
                value={modele}
                onChange={(e) => setModele(e.target.value)}
                placeholder="Ex : Grand Boubou 3 pièces Bazin Riche"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Date de Livraison Prévue *
              </label>
              <CustomDatePicker value={dateLivraison} onChange={setDateLivraison} min={todayISO} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Détails & Instructions de coupe
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex : Broderie dorée serrée, col officier, doublure soie..."
              className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>
        </div>

        {/* 2. Mensurations */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-[#10251d] flex items-center gap-2">
              <Scissors className="w-4 h-4 text-[#163a2c]" />
              <span>2. Mensurations Corporelles</span>
            </h2>
            {selectedClientId && (
              <span className="text-xs text-[#2e6b4f] font-bold bg-emerald-50 px-2.5 py-1 rounded-md">
                Gabarit client appliqué
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {mesures.map((m, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                <label className="block text-[10px] font-bold text-[#10251d]/60 mb-0.5">
                  {m.label}
                </label>
                <input
                  type="text"
                  value={m.valeur}
                  onChange={(e) => {
                    const next = [...mesures];
                    next[idx].valeur = e.target.value;
                    setMesures(next);
                  }}
                  placeholder="Ex : 102 cm"
                  className="w-full p-1.5 rounded-lg border border-[#ece4cf] bg-white text-xs font-bold text-[#163a2c] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 3. Photos Tissus */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-[#10251d] flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#163a2c]" />
              <span>3. Photos & Preuves de Tissus</span>
            </h2>
            <label className="cursor-pointer py-1.5 px-3 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center gap-1.5 hover:bg-[#1f4a38]">
              <Plus className="w-4 h-4 text-[#f2b33d]" />
              <span>Ajouter photo</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>

          {photos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map((ph, idx) => (
                <div
                  key={idx}
                  className="relative rounded-xl border border-[#ece4cf] overflow-hidden bg-[#fdfbf7]"
                >
                  <img src={ph.url} alt={ph.label} className="w-full h-28 object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  <div className="p-1 bg-white text-center">
                    <span className="text-[10px] font-bold text-[#10251d] truncate block">
                      {ph.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#10251d]/40 italic text-center py-3 bg-[#fdfbf7] rounded-xl border border-dashed border-[#ece4cf]">
              Aucune photo de tissu attachée pour le moment.
            </p>
          )}
        </div>

        {/* 4. Tarification & Acompte (Mobile Money, Carte Bancaire, Espèces) */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-[#10251d] flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#163a2c]" />
            <span>4. Tarification & Acompte Initial</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Prix Total Confection (FCFA) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={prix}
                onChange={(e) => setPrix(e.target.value)}
                placeholder="Ex : 50000"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] font-bold text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Acompte Versé (Optionnel)
              </label>
              <input
                type="number"
                min={0}
                max={prix ? parseFloat(prix) : undefined}
                value={acompteMontant}
                onChange={(e) => setAcompteMontant(e.target.value)}
                placeholder={prix ? `Max : ${prix}` : "Ex : 25000"}
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] font-bold text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Moyen de Paiement
              </label>
              <CustomSelect
                options={[
                  { value: "Mobile Money", label: "Mobile Money" },
                  { value: "Carte Bancaire", label: "Carte Bancaire" },
                  { value: "Espèces", label: "Espèces (Comptant)" },
                ]}
                value={acompteMode}
                onChange={(val) => setAcompteMode(val as ModePaiement)}
              />
            </div>
          </div>

          {/* Résumé Reste à Payer (calcul automatique) */}
          <div className="grid grid-cols-3 divide-x divide-[#ece4cf] rounded-xl border-2 border-dashed border-[#ece4cf] bg-[#fdfbf7] text-center overflow-hidden">
            <div className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#10251d]/45 font-bold">Prix Total</p>
              <p className="font-extrabold text-sm sm:text-base text-[#10251d] mt-0.5">
                {fmtF(parseFloat(prix) || 0)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-[#10251d]/45 font-bold">Acompte</p>
              <p className="font-extrabold text-sm sm:text-base text-[#2e6b4f] mt-0.5">
                {fmtF(parseFloat(acompteMontant) || 0)}
              </p>
            </div>
            <div className="p-3 bg-[#f2b33d]/10">
              <p className="text-[10px] uppercase tracking-wider text-[#10251d]/45 font-bold">Reste à Payer</p>
              <p className="font-extrabold text-sm sm:text-base text-[#e4572e] mt-0.5">
                {fmtF(Math.max(0, (parseFloat(prix) || 0) - (parseFloat(acompteMontant) || 0)))}
              </p>
            </div>
          </div>
        </div>

        {/* Bouton de validation */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md active:scale-98 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#f2b33d]" />
              <span>Valider & Enregistrer la Commande</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
