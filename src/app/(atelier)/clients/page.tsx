"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Plus,
  Phone,
  Scissors,
  MessageCircle,
  Edit2,
  Trash2,
  Eye,
  Check,
  Ruler,
  FileSpreadsheet,
} from "lucide-react";
import {
  getClients,
  createClientWithMesures,
  updateClient,
  deleteClient,
} from "@/backend/services/clients.service";
import type { Client } from "@/backend/types/database.types";
import { openWhatsApp } from "@/frontend/lib/utils";
import { Modal } from "@/frontend/components/UI";
import { Skeleton } from "@/frontend/components/Skeleton";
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

export default function ClientsPage() {
  const { showToast } = useToast();
  const { atelierId } = useCurrentAtelier();

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modals States
  const [modalCreateOpen, setModalCreateOpen] = useState(false);
  const [modalViewOpen, setModalViewOpen] = useState(false);
  const [modalEditOpen, setModalEditOpen] = useState(false);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);

  // Client ciblé pour View / Edit / Delete
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Formulaire Création (Create)
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [notes, setNotes] = useState("");
  const [includeMesures, setIncludeMesures] = useState(false);
  const [createMesures, setCreateMesures] = useState<Array<{ label: string; valeur: string }>>(
    DEFAULT_MESURES.map((label) => ({ label, valeur: "" }))
  );

  // Formulaire Édition (Update)
  const [editNom, setEditNom] = useState("");
  const [editTelephone, setEditTelephone] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editMesures, setEditMesures] = useState<Array<{ label: string; valeur: string }>>([]);

  useEffect(() => {
    async function load() {
      if (!atelierId) return;
      try {
        const data = await getClients(atelierId);
        setClients(data);
      } catch {
        setClients([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [atelierId]);

  // --- 1. CRUD : CREATE ---
  const handleSaveNewClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim() || !telephone.trim()) {
      showToast("Le nom et le téléphone sont obligatoires", "error");
      return;
    }

    const filledMesures = includeMesures
      ? createMesures.filter((m) => m.valeur && m.valeur.trim() !== "")
      : [];

    const newC: Client = {
      id: Math.random().toString(),
      atelier_id: atelierId,
      nom,
      telephone,
      notes,
      cree_le: new Date().toISOString(),
      mis_a_jour_le: new Date().toISOString(),
      mesures: filledMesures.map((m, i) => ({
        id: `m-new-${i}`,
        client_id: "temp",
        atelier_id: atelierId,
        label: m.label,
        valeur: m.valeur,
        mis_a_jour_le: new Date().toISOString(),
      })),
    };

    setClients([newC, ...clients]);
    setModalCreateOpen(false);
    setNom("");
    setTelephone("");
    setNotes("");
    setIncludeMesures(false);
    setCreateMesures(DEFAULT_MESURES.map((label) => ({ label, valeur: "" })));
    showToast(`Client ${nom} enregistré avec succès !`, "success");

    try {
      await createClientWithMesures(atelierId, nom, telephone, notes, filledMesures);
    } catch {}
  };

  // --- 2. CRUD : READ ---
  const openViewClient = (c: Client) => {
    setSelectedClient(c);
    setModalViewOpen(true);
  };

  // --- 3. CRUD : UPDATE ---
  const openEditClient = (c: Client) => {
    setSelectedClient(c);
    setEditNom(c.nom);
    setEditTelephone(c.telephone);
    setEditNotes(c.notes || "");

    const base = DEFAULT_MESURES;
    const merged = base.map((l) => {
      const match = (c.mesures || []).find((m) => m.label.toLowerCase() === l.toLowerCase());
      return { label: l, valeur: match ? match.valeur : "" };
    });

    (c.mesures || []).forEach((m) => {
      if (!merged.some((item) => item.label.toLowerCase() === m.label.toLowerCase())) {
        merged.push({ label: m.label, valeur: m.valeur });
      }
    });

    setEditMesures(merged);
    setModalEditOpen(true);
  };

  const handleSaveEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    const filled = editMesures.filter((m) => m.valeur && m.valeur.trim() !== "");

    const updatedList = clients.map((c) => {
      if (c.id === selectedClient.id) {
        return {
          ...c,
          nom: editNom,
          telephone: editTelephone,
          notes: editNotes,
          mesures: filled.map((m, i) => ({
            id: `m-${i}`,
            client_id: c.id,
            atelier_id: atelierId,
            label: m.label,
            valeur: m.valeur,
            mis_a_jour_le: new Date().toISOString(),
          })),
        };
      }
      return c;
    });

    setClients(updatedList);
    setModalEditOpen(false);
    showToast(`Fiche de ${editNom} mise à jour !`, "success");

    try {
      await updateClient(
        selectedClient.id,
        atelierId,
        { nom: editNom, telephone: editTelephone, notes: editNotes },
        filled
      );
    } catch {}
  };

  // --- 4. CRUD : DELETE ---
  const openDeleteClient = (c: Client) => {
    setSelectedClient(c);
    setModalDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedClient) return;
    setClients(clients.filter((c) => c.id !== selectedClient.id));
    setModalDeleteOpen(false);
    showToast(`Client ${selectedClient.nom} supprimé`, "info");

    try {
      await deleteClient(selectedClient.id, atelierId);
    } catch {}
  };

  const handleExportCSV = () => {
    if (clients.length === 0) {
      showToast("Aucun client à exporter", "info");
      return;
    }

    const headers = ["Nom", "Telephone", "Notes", "Nombre_Mesures"];
    const rows = clients.map((c) => [
      `"${c.nom || ""}"`,
      c.telephone || "",
      `"${c.notes || ""}"`,
      c.mesures?.length || 0,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `clients_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Export CSV des clients téléchargé !", "success");
  };

  const filtered = clients.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      c.nom?.toLowerCase().includes(q) ||
      c.telephone?.includes(q) ||
      c.notes?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* En-tête Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
            Répertoire Clients
          </h1>
          <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
            Gérez vos clients, enregistrez directement leurs mensurations et consultez leurs fiches (CRUD).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="py-2.5 px-4 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] font-bold text-xs flex items-center gap-1.5 hover:bg-[#f6f1e4] transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2e6b4f]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => {
              setIncludeMesures(false);
              setModalCreateOpen(true);
            }}
            className="py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98"
          >
            <Plus className="w-4 h-4 text-[#f2b33d]" />
            <span>+ Ajouter un Client</span>
          </button>
        </div>
      </div>

      {/* Barre de Recherche Instantanée */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10251d]/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher par nom de client, numéro de téléphone ou notes..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
        />
      </div>

      {/* SKELETON LOADING */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-[#ece4cf] space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-3 w-24" />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Skeleton className="h-10 rounded-lg" />
                <Skeleton className="h-10 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        /* Grille des Cartes Clients */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:shadow-[0_4px_12px_rgba(16,37,29,0.06)] hover:border-[#163a2c] transition-all space-y-4 flex flex-col justify-between"
            >
              <div>
                {/* Ligne En-tête Client */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#10251d]">{c.nom}</h3>
                    <p className="text-xs text-[#10251d]/60 mt-0.5">{c.telephone}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openWhatsApp(c.telephone, "Bonjour !")}
                      className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-emerald-50 text-[#2e6b4f]"
                      title="WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => openEditClient(c)}
                      className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-[#f6f1e4] text-[#10251d]/60"
                      title="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => openDeleteClient(c)}
                      className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-rose-50 text-rose-600"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {c.notes && (
                  <p className="text-xs text-[#10251d]/75 mt-3 p-2.5 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                    {c.notes}
                  </p>
                )}

                {/* Aperçu Mesures */}
                <div className="mt-3.5 pt-3 border-t border-[#ece4cf]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#10251d]/50">
                      Mensurations ({c.mesures?.length || 0})
                    </span>
                    <button
                      onClick={() => openViewClient(c)}
                      className="text-xs font-bold text-[#163a2c] flex items-center gap-1 hover:underline"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Voir tout</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(c.mesures && c.mesures.length > 0 ? c.mesures.slice(0, 4) : []).map((m) => (
                      <div key={m.id} className="p-2 rounded-lg bg-[#fdfbf7] border border-[#ece4cf] text-xs">
                        <span className="text-[#10251d]/50 block text-[10px]">{m.label}</span>
                        <span className="font-bold text-[#163a2c]">{m.valeur}</span>
                      </div>
                    ))}
                    {(!c.mesures || c.mesures.length === 0) && (
                      <p className="col-span-2 text-xs text-[#10251d]/40 italic py-1">
                        Aucune mesure enregistrée.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bouton Action Créer Commande */}
              <div className="pt-3 border-t border-[#ece4cf] flex items-center gap-2">
                <button
                  onClick={() => openViewClient(c)}
                  className="py-2 px-3 rounded-xl border border-[#ece4cf] bg-[#fdfbf7] hover:bg-[#ece4cf] font-bold text-xs flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Fiche</span>
                </button>

                <Link
                  href={`/commandes/nouvelle?clientId=${c.id}`}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#163a2c] text-white hover:bg-[#1f4a38] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Scissors className="w-3.5 h-3.5 text-[#f2b33d]" />
                  <span>Nouvelle Commande</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#ece4cf] space-y-3">
          <p className="text-xs text-[#10251d]/60">
            {searchTerm ? "Aucun client trouvé pour cette recherche." : "Aucun client enregistré dans cet atelier."}
          </p>
          <button
            onClick={() => setModalCreateOpen(true)}
            className="py-2 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-[#f2b33d]" />
            <span>+ Ajouter un premier client</span>
          </button>
        </div>
      )}

      {/* 1. MODAL AJOUTER CLIENT */}
      <Modal
        isOpen={modalCreateOpen}
        onClose={() => setModalCreateOpen(false)}
        title="Ajouter un Client"
        maxWidth={includeMesures ? "max-w-xl" : "max-w-md"}
      >
        <form onSubmit={handleSaveNewClient} className="space-y-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Nom complet *
              </label>
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex : Mariama Diallo"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Téléphone WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="+221 77 123 45 67"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Notes & Préférences
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Préférence de style, cérémonies, VIP..."
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#ece4cf]">
            <label className="flex items-center gap-3 cursor-pointer select-none p-3 rounded-xl border border-[#ece4cf] bg-[#fdfbf7] hover:bg-[#f6f1e4] transition-colors">
              <input
                type="checkbox"
                checked={includeMesures}
                onChange={(e) => setIncludeMesures(e.target.checked)}
                className="w-4 h-4 rounded text-[#163a2c] focus:ring-[#163a2c] accent-[#163a2c] cursor-pointer"
              />
              <div className="flex-1">
                <span className="text-xs font-bold text-[#10251d] flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-[#d89b2f]" />
                  <span>Enregistrer les mensurations maintenant</span>
                </span>
                <span className="text-[11px] text-[#10251d]/60 block">
                  Cochez pour saisir la poitrine, taille, épaules, longueur...
                </span>
              </div>
            </label>
          </div>

          {includeMesures && (
            <div className="space-y-2 pt-2 border-t border-[#ece4cf]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#163a2c]">
                Mensurations Corporelles
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                {createMesures.map((m, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                    <label className="block text-[10px] font-bold text-[#10251d]/70 mb-0.5">
                      {m.label}
                    </label>
                    <input
                      type="text"
                      value={m.valeur}
                      onChange={(e) => {
                        const next = [...createMesures];
                        next[idx].valeur = e.target.value;
                        setCreateMesures(next);
                      }}
                      placeholder="Ex : 98 cm"
                      className="w-full p-1.5 rounded-lg border border-[#ece4cf] bg-white text-xs font-bold text-[#163a2c] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full mt-3 py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98"
          >
            <Check className="w-4 h-4 text-[#f2b33d]" />
            <span>Enregistrer le Client</span>
          </button>
        </form>
      </Modal>

      {/* 2. MODAL CONSULTER */}
      <Modal
        isOpen={modalViewOpen}
        onClose={() => setModalViewOpen(false)}
        title={`Fiche Client : ${selectedClient?.nom}`}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#fdfbf7] border border-[#ece4cf] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#10251d]/60">Téléphone WhatsApp</span>
              <button
                onClick={() => openWhatsApp(selectedClient?.telephone || "", "Bonjour !")}
                className="py-1 px-2.5 rounded-lg bg-[#2e6b4f] text-white font-bold text-xs flex items-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Ouvrir WhatsApp</span>
              </button>
            </div>
            <p className="font-bold text-sm text-[#10251d]">{selectedClient?.telephone}</p>

            {selectedClient?.notes && (
              <p className="text-xs text-[#10251d]/80 pt-2 border-t border-[#ece4cf]">
                <span className="font-bold">Notes : </span> {selectedClient.notes}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#163a2c]">
                Toutes les Mensurations ({selectedClient?.mesures?.length || 0})
              </h4>
              <button
                onClick={() => {
                  setModalViewOpen(false);
                  if (selectedClient) openEditClient(selectedClient);
                }}
                className="text-xs font-bold text-[#163a2c] hover:underline flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                <span>Modifier</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
              {(selectedClient?.mesures || []).map((m) => (
                <div key={m.id} className="p-2.5 rounded-xl bg-white border border-[#ece4cf]">
                  <span className="text-[10px] font-bold text-[#10251d]/60 block">{m.label}</span>
                  <span className="font-bold text-xs text-[#163a2c]">{m.valeur}</span>
                </div>
              ))}
              {(!selectedClient?.mesures || selectedClient.mesures.length === 0) && (
                <p className="col-span-3 text-xs text-[#10251d]/40 italic py-2">
                  Aucune mesure enregistrée pour le moment.
                </p>
              )}
            </div>
          </div>

          <Link
            href={`/commandes/nouvelle?clientId=${selectedClient?.id}`}
            className="w-full py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm"
          >
            <Scissors className="w-4 h-4 text-[#f2b33d]" />
            <span>Prendre une Commande avec ce Client</span>
          </Link>
        </div>
      </Modal>

      {/* 3. MODAL MODIFIER */}
      <Modal
        isOpen={modalEditOpen}
        onClose={() => setModalEditOpen(false)}
        title={`Modifier ${selectedClient?.nom}`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveEditClient} className="space-y-4">
          <div className="space-y-3 pb-3 border-b border-[#ece4cf]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={editNom}
                  onChange={(e) => setEditNom(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                  Téléphone WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={editTelephone}
                  onChange={(e) => setEditTelephone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Notes & Préférences
              </label>
              <input
                type="text"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#163a2c]">
              Mensurations Corporelles
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
              {editMesures.map((m, idx) => (
                <div key={idx} className="p-2 rounded-xl bg-[#fdfbf7] border border-[#ece4cf]">
                  <label className="block text-[10px] font-bold text-[#10251d]/70 mb-0.5">
                    {m.label}
                  </label>
                  <input
                    type="text"
                    value={m.valeur}
                    onChange={(e) => {
                      const next = [...editMesures];
                      next[idx].valeur = e.target.value;
                      setEditMesures(next);
                    }}
                    placeholder="Ex : 98 cm"
                    className="w-full p-1.5 rounded-lg border border-[#ece4cf] bg-white text-xs font-bold text-[#163a2c] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm"
          >
            <Check className="w-4 h-4 text-[#f2b33d]" />
            <span>Enregistrer les Modifications</span>
          </button>
        </form>
      </Modal>

      {/* 4. MODAL SUPPRIMER */}
      <Modal
        isOpen={modalDeleteOpen}
        onClose={() => setModalDeleteOpen(false)}
        title="Supprimer le client"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#10251d]/80">
            Êtes-vous sûr de vouloir supprimer la fiche de{" "}
            <span className="font-bold text-[#163a2c]">{selectedClient?.nom}</span> ({selectedClient?.telephone}) ainsi que toutes ses mensurations ?
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setModalDeleteOpen(false)}
              className="flex-1 py-2 px-4 rounded-xl border border-[#ece4cf] bg-[#f6f1e4] text-[#10251d] font-bold text-xs hover:bg-[#ece4cf]"
            >
              Annuler
            </button>
            <button
              onClick={handleConfirmDelete}
              className="flex-1 py-2 px-4 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-sm"
            >
              Supprimer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
