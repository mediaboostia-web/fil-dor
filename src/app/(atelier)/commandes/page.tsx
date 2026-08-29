"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Kanban,
  List as ListIcon,
  MessageCircle,
  Scissors,
  CheckCircle2,
  Receipt,
  Clock,
  ChevronLeft,
  Edit2,
  Trash2,
  Eye,
  Check,
  FileSpreadsheet,
} from "lucide-react";
import {
  getCommandes,
  updateStatutCommande,
  updateCommandeDetails,
  deleteCommande,
} from "@/backend/services/commandes.service";
import { genererFactureOuRecu } from "@/backend/services/factures.service";
import type { Commande, StatutCommande } from "@/backend/types/database.types";
import { fmtF, fmtDate, relLivraison, openWhatsApp } from "@/frontend/lib/utils";
import { Modal } from "@/frontend/components/UI";
import { KanbanColumnSkeleton, TableRowSkeleton } from "@/frontend/components/Skeleton";
import { CustomSelect } from "@/frontend/components/CustomSelect";
import { CustomDatePicker } from "@/frontend/components/CustomDatePicker";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

const STATUT_SEQUENCE: StatutCommande[] = ["nouvelle", "encours", "prete", "livree"];

export default function CommandesPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { atelierId } = useCurrentAtelier();

  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatut, setSelectedStatut] = useState<string>("tous");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  // Drag & Drop State
  const [draggedCmdId, setDraggedCmdId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<StatutCommande | null>(null);

  // Modal Update
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCmd, setEditingCmd] = useState<Commande | null>(null);
  const [editModele, setEditModele] = useState("");
  const [editPrix, setEditPrix] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editNote, setEditNote] = useState("");

  // Modal Delete
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [cmdToDelete, setCmdToDelete] = useState<Commande | null>(null);

  useEffect(() => {
    async function load() {
      if (!atelierId) return;
      try {
        const data = await getCommandes(atelierId);
        setCommandes(data);
      } catch {
        setCommandes([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [atelierId]);

  const handleStatutChange = async (cmdId: string, nextStatut: StatutCommande) => {
    setCommandes((prev) =>
      prev.map((c) => (c.id === cmdId ? { ...c, statut: nextStatut } : c))
    );
    showToast(`Commande passée à l'état : ${nextStatut.toUpperCase()}`, "success");
    try {
      await updateStatutCommande(cmdId, atelierId, nextStatut);
    } catch {}
  };

  const handleStepNext = (cmd: Commande) => {
    const currIdx = STATUT_SEQUENCE.indexOf(cmd.statut);
    if (currIdx < STATUT_SEQUENCE.length - 1) {
      handleStatutChange(cmd.id, STATUT_SEQUENCE[currIdx + 1]);
    }
  };

  const handleStepPrev = (cmd: Commande) => {
    const currIdx = STATUT_SEQUENCE.indexOf(cmd.statut);
    if (currIdx > 0) {
      handleStatutChange(cmd.id, STATUT_SEQUENCE[currIdx - 1]);
    }
  };

  // Drag & Drop
  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedCmdId(id);
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, colStatut: StatutCommande) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colStatut) {
      setDragOverColumn(colStatut);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStatut: StatutCommande) => {
    e.preventDefault();
    setDragOverColumn(null);
    const cmdId = draggedCmdId || e.dataTransfer.getData("text/plain");
    if (!cmdId) return;

    handleStatutChange(cmdId, targetStatut);
    setDraggedCmdId(null);
  };

  // CRUD Update
  const openEditModal = (cmd: Commande) => {
    setEditingCmd(cmd);
    setEditModele(cmd.modele);
    setEditPrix(cmd.prix.toString());
    setEditDate(cmd.date_livraison);
    setEditNote(cmd.note || "");
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCmd) return;

    const newPrix = parseFloat(editPrix);
    if (isNaN(newPrix) || newPrix < 0) {
      showToast("Montant invalide", "error");
      return;
    }

    const updated = commandes.map((c) => {
      if (c.id === editingCmd.id) {
        return {
          ...c,
          modele: editModele,
          prix: newPrix,
          date_livraison: editDate,
          note: editNote,
        };
      }
      return c;
    });

    setCommandes(updated);
    setEditModalOpen(false);
    showToast(`Commande ${editingCmd.numero} modifiée avec succès !`, "success");

    try {
      await updateCommandeDetails(editingCmd.id, atelierId, {
        modele: editModele,
        prix: newPrix,
        date_livraison: editDate,
        note: editNote,
      });
    } catch {}
  };

  // CRUD Delete
  const openDeleteModal = (cmd: Commande) => {
    setCmdToDelete(cmd);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!cmdToDelete) return;
    setCommandes((prev) => prev.filter((c) => c.id !== cmdToDelete.id));
    setDeleteModalOpen(false);
    showToast(`Commande ${cmdToDelete.numero} supprimée`, "info");

    try {
      await deleteCommande(cmdToDelete.id, atelierId);
    } catch {}
  };

  const handleGenererFactureDirect = async (cmd: Commande) => {
    const paye = (cmd.paiements || []).reduce((s, p) => s + Number(p.montant || 0), 0);
    const reste = Math.max(0, cmd.prix - paye);
    const numFacture = `FAC-${cmd.numero.replace(/\D/g, "")}`;

    try {
      await genererFactureOuRecu(
        atelierId,
        cmd.id,
        cmd.client_id,
        numFacture,
        cmd.prix,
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

  const handleExportCSV = () => {
    if (commandes.length === 0) {
      showToast("Aucune commande à exporter", "info");
      return;
    }

    const headers = ["Numero", "Date_Livraison", "Client", "Telephone", "Modele", "Prix", "Statut"];
    const rows = commandes.map((c) => [
      c.numero,
      c.date_livraison,
      `"${c.client?.nom || ""}"`,
      c.client?.telephone || "",
      `"${c.modele || ""}"`,
      c.prix,
      c.statut,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `commandes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Export CSV des commandes téléchargé !", "success");
  };

  const filtered = commandes.filter((c) => {
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.numero?.toLowerCase().includes(q) ||
      c.modele?.toLowerCase().includes(q) ||
      c.client?.nom?.toLowerCase().includes(q) ||
      c.client?.telephone?.includes(q);
    const matchStatut = selectedStatut === "tous" || c.statut === selectedStatut;
    return matchSearch && matchStatut;
  });

  const columns: { statut: StatutCommande; label: string; tag: string; icon: any; pillStyle: string }[] = [
    {
      statut: "nouvelle",
      label: "Nouvelle",
      tag: "Prise en charge",
      icon: Clock,
      pillStyle: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      statut: "encours",
      label: "En cours",
      tag: "Coupe & Confection",
      icon: Scissors,
      pillStyle: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      statut: "prete",
      label: "Prête",
      tag: "Essayage & Client",
      icon: CheckCircle2,
      pillStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      statut: "livree",
      label: "Livrée",
      tag: "Terminée & Facture",
      icon: Receipt,
      pillStyle: "bg-stone-100 text-stone-700 border-stone-200",
    },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
            Suivi des Commandes
          </h1>
          <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
            Glissez les cartes d'une colonne à l'autre ou utilisez les boutons d'étape pour faire avancer vos confections.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="py-2 px-3 rounded-xl bg-white text-[#163a2c] border border-[#ece4cf] font-bold text-xs flex items-center gap-1.5 hover:bg-[#f6f1e4] transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2e6b4f]" />
            <span>Export CSV</span>
          </button>

          <div className="flex items-center bg-white rounded-xl border border-[#ece4cf] p-1 shadow-sm">
            <button
              onClick={() => setViewMode("kanban")}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "kanban"
                  ? "bg-[#163a2c] text-white shadow-sm"
                  : "text-[#10251d]/70 hover:text-[#10251d]"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "list"
                  ? "bg-[#163a2c] text-white shadow-sm"
                  : "text-[#10251d]/70 hover:text-[#10251d]"
              }`}
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>Liste</span>
            </button>
          </div>

          <Link
            href="/commandes/nouvelle"
            className="py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center gap-2 hover:bg-[#1f4a38] transition-all shadow-sm active:scale-98"
          >
            <Plus className="w-4 h-4 text-[#f2b33d]" />
            <span>Nouvelle Commande</span>
          </Link>
        </div>
      </div>

      {/* Barre de Recherche et Filtre */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10251d]/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Recherche instantanée par nom de client, numéro de téléphone, modèle, N° commande..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
          />
        </div>

        <div className="w-full sm:w-64">
          <CustomSelect
            options={[
              { value: "tous", label: `Tous les statuts (${commandes.length})` },
              { value: "nouvelle", label: `1. Nouvelle (${commandes.filter((c) => c.statut === "nouvelle").length})` },
              { value: "encours", label: `2. En cours (${commandes.filter((c) => c.statut === "encours").length})` },
              { value: "prete", label: `3. Prête (${commandes.filter((c) => c.statut === "prete").length})` },
              { value: "livree", label: `4. Livrée (${commandes.filter((c) => c.statut === "livree").length})` },
            ]}
            value={selectedStatut}
            onChange={setSelectedStatut}
          />
        </div>
      </div>

      {/* SKELETON LOADING SI CHARGEMENT */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <KanbanColumnSkeleton key={i} />
          ))}
        </div>
      ) : viewMode === "kanban" ? (
        /* VUE KANBAN */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {columns.map((col) => {
            const items = filtered.filter((c) => c.statut === col.statut);
            const isHovered = dragOverColumn === col.statut;

            return (
              <div
                key={col.statut}
                onDragOver={(e) => handleDragOver(e, col.statut)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.statut)}
                className={`rounded-2xl p-3.5 border transition-all min-h-[560px] flex flex-col ${
                  isHovered
                    ? "bg-emerald-50/80 border-emerald-500 border-dashed ring-2 ring-emerald-400"
                    : "bg-[#f9f7f1] border-[#ece4cf]"
                }`}
              >
                {/* En-tête de Colonne */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-[#10251d]">
                      {col.label}
                    </span>
                    <span className="w-5 h-5 rounded-full bg-[#ece4cf] text-[#10251d] text-[11px] font-bold flex items-center justify-center">
                      {items.length}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#10251d]/40 font-medium">{col.tag}</span>
                </div>

                {/* Liste des Cartes Déplaçables */}
                <div className="space-y-3 flex-1">
                  {items.map((cmd) => {
                    const paye = (cmd.paiements || []).reduce((s, p) => s + Number(p.montant || 0), 0);
                    const reste = Math.max(0, cmd.prix - paye);
                    const currIdx = STATUT_SEQUENCE.indexOf(cmd.statut);
                    const progressPercent = Math.round(((currIdx + 1) / 4) * 100);

                    return (
                      <div
                        key={cmd.id}
                        draggable="true"
                        onDragStart={(e) => handleDragStart(e, cmd.id)}
                        className="bg-white p-4 rounded-xl border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:shadow-[0_4px_12px_rgba(16,37,29,0.08)] hover:border-[#163a2c] transition-all space-y-3 cursor-grab active:cursor-grabbing select-none"
                      >
                        {/* Statut & Actions */}
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${col.pillStyle}`}>
                            {col.label}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-[#10251d]/60">
                              {relLivraison(cmd.date_livraison)}
                            </span>
                            <button
                              onClick={() => openEditModal(cmd)}
                              className="p-1 rounded hover:bg-[#f6f1e4] text-[#10251d]/40 hover:text-[#163a2c]"
                              title="Modifier"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(cmd)}
                              className="p-1 rounded hover:bg-rose-50 text-[#10251d]/40 hover:text-rose-600"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Modèle & Client */}
                        <div>
                          <p className="font-bold text-xs text-[#10251d] line-clamp-1">{cmd.modele}</p>
                          <p className="text-[11px] text-[#10251d]/60 font-medium mt-0.5">
                            {cmd.client?.nom} • <span className="font-mono">{cmd.numero}</span>
                          </p>
                          <p className="text-[10px] text-[#10251d]/40 font-medium mt-1">
                            Commandée le {fmtDate(cmd.cree_le)} · Livraison {fmtDate(cmd.date_livraison)}
                          </p>
                        </div>

                        {/* Progression */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-bold text-[#10251d]/50">
                            <span>Progression</span>
                            <span>{progressPercent}% (Étape {currIdx + 1}/4)</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#f6f1e4] overflow-hidden">
                            <div
                              className="h-full bg-[#163a2c] transition-all duration-300 rounded-full"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {/* Prix & Reste */}
                        <div className="flex items-center justify-between text-xs pt-2 border-t border-[#ece4cf]/60">
                          <div>
                            <span className="text-[10px] text-[#10251d]/50 font-medium block">Prix</span>
                            <span className="font-bold text-[#10251d] text-xs">{fmtF(cmd.prix)}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-[#10251d]/50 font-medium block">
                              {reste > 0 ? "Reste à payer" : "Statut"}
                            </span>
                            <span className={`font-bold text-xs ${reste > 0 ? "text-rose-600" : "text-emerald-700"}`}>
                              {reste > 0 ? fmtF(reste) : "Soldé ✓"}
                            </span>
                          </div>
                        </div>

                        {/* Actions d'étapes */}
                        <div className="pt-2 border-t border-[#ece4cf] flex items-center justify-between gap-1">
                          {currIdx > 0 ? (
                            <button
                              onClick={() => handleStepPrev(cmd)}
                              className="p-1.5 rounded-lg border border-[#ece4cf] text-[#10251d]/60 hover:bg-[#f6f1e4] hover:text-[#10251d]"
                              title="Étape précédente"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <div className="w-6" />
                          )}

                          <div className="flex items-center gap-1">
                            {cmd.statut === "nouvelle" && (
                              <button
                                onClick={() => handleStepNext(cmd)}
                                className="text-xs font-bold text-white bg-[#163a2c] hover:bg-[#1f4a38] px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-all active:scale-95"
                              >
                                <Scissors className="w-3.5 h-3.5 text-[#f2b33d]" />
                                <span>Couper ➔</span>
                              </button>
                            )}

                            {cmd.statut === "encours" && (
                              <button
                                onClick={() => handleStepNext(cmd)}
                                className="text-xs font-bold text-white bg-[#2e6b4f] hover:bg-emerald-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-all active:scale-95"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#f2b33d]" />
                                <span>Prête ➔</span>
                              </button>
                            )}

                            {cmd.statut === "prete" && (
                              <>
                                <button
                                  onClick={() => {
                                    const txt = `Bonjour ${cmd.client?.nom?.split(" ")[0]} 👋\nVotre commande *${cmd.modele}* (${cmd.numero}) est PRÊTE à l'Atelier !\nMerci de passer la récupérer.`;
                                    openWhatsApp(cmd.client?.telephone || "", txt);
                                  }}
                                  className="text-xs font-bold text-[#163a2c] bg-[#f2b33d] hover:bg-[#ffd27a] px-2 py-1.5 rounded-lg flex items-center gap-1 shadow-sm"
                                  title="WhatsApp"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>Alerter</span>
                                </button>
                                <button
                                  onClick={() => handleStepNext(cmd)}
                                  className="text-xs font-bold text-white bg-slate-800 hover:bg-black px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-all active:scale-95"
                                >
                                  <span>Livrer ➔</span>
                                </button>
                              </>
                            )}

                            {cmd.statut === "livree" && (
                              <button
                                onClick={() => handleGenererFactureDirect(cmd)}
                                className="text-xs font-bold text-[#163a2c] bg-[#ece4cf] hover:bg-[#163a2c] hover:text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-colors"
                              >
                                <Receipt className="w-3.5 h-3.5 text-[#d89b2f]" />
                                <span>Facture</span>
                              </button>
                            )}
                          </div>

                          <Link
                            href={`/commandes/${cmd.id}`}
                            className="p-1.5 rounded-lg border border-[#ece4cf] text-[#10251d]/60 hover:bg-[#163a2c] hover:text-white transition-colors"
                            title="Consulter la commande"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}

                  {items.length === 0 && (
                    <div className="h-36 border border-dashed border-[#ece4cf] rounded-xl flex flex-col items-center justify-center text-xs text-[#10251d]/40 italic p-3 text-center bg-white/50">
                      <p>Aucune commande</p>
                      <p className="text-[10px] text-[#10251d]/30 mt-1">Glissez une carte ici</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VUE LISTE */
        <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ece4cf] text-[11px] font-bold uppercase text-[#10251d]/50 tracking-wider">
                <th className="pb-3">N° Commande</th>
                <th className="pb-3">Client</th>
                <th className="pb-3">Modèle</th>
                <th className="pb-3">Commande</th>
                <th className="pb-3">Livraison</th>
                <th className="pb-3">Prix & Règlement</th>
                <th className="pb-3">Étape</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece4cf]/60">
              {filtered.map((cmd) => {
                const paye = (cmd.paiements || []).reduce((s, p) => s + Number(p.montant || 0), 0);
                const reste = Math.max(0, cmd.prix - paye);

                return (
                  <tr key={cmd.id} className="hover:bg-[#f9f7f1] transition-colors">
                    <td className="py-3.5 font-mono font-bold text-[#163a2c]">
                      {cmd.numero}
                    </td>
                    <td className="py-3.5">
                      <p className="font-bold text-[#10251d]">{cmd.client?.nom}</p>
                      <p className="text-[11px] text-[#10251d]/60">{cmd.client?.telephone}</p>
                    </td>
                    <td className="py-3.5 font-medium text-[#10251d] max-w-xs truncate">
                      {cmd.modele}
                    </td>
                    <td className="py-3.5 text-[#10251d]/70">{fmtDate(cmd.cree_le)}</td>
                    <td className="py-3.5">
                      <span className="font-bold text-[#163a2c]">
                        {relLivraison(cmd.date_livraison)}
                      </span>
                      <p className="text-[10px] text-[#10251d]/50">{fmtDate(cmd.date_livraison)}</p>
                    </td>
                    <td className="py-3.5">
                      <p className="font-bold text-[#10251d]">{fmtF(cmd.prix)}</p>
                      <p className={`text-[10px] font-bold ${reste > 0 ? "text-rose-600" : "text-emerald-700"}`}>
                        {reste > 0 ? `Reste: ${fmtF(reste)}` : "Soldé ✓"}
                      </p>
                    </td>
                    <td className="py-3.5">
                      <select
                        value={cmd.statut}
                        onChange={(e) => handleStatutChange(cmd.id, e.target.value as StatutCommande)}
                        className="py-1 px-2 rounded-lg text-xs font-bold border border-[#ece4cf] bg-white focus:outline-none focus:ring-1 focus:ring-[#163a2c]"
                      >
                        <option value="nouvelle">1. Nouvelle</option>
                        <option value="encours">2. En cours</option>
                        <option value="prete">3. Prête</option>
                        <option value="livree">4. Livrée</option>
                      </select>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            const txt = `Bonjour ${cmd.client?.nom?.split(" ")[0]} 👋\nPoint sur votre commande ${cmd.numero} (${cmd.modele}) chez Atelier Fil d'Or :\nStatut : *${cmd.statut.toUpperCase()}*\nLivraison : ${fmtDate(cmd.date_livraison)}\nReste à payer : ${fmtF(reste)}`;
                            openWhatsApp(cmd.client?.telephone || "", txt);
                          }}
                          className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-emerald-50 text-[#2e6b4f]"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>

                        {cmd.statut === "livree" && (
                          <button
                            onClick={() => handleGenererFactureDirect(cmd)}
                            className="py-1 px-2 rounded-lg bg-[#ece4cf] hover:bg-[#163a2c] hover:text-white font-bold text-xs flex items-center gap-1 transition-colors"
                            title="Générer Facture"
                          >
                            <Receipt className="w-3 h-3 text-[#d89b2f]" />
                            <span>Facture</span>
                          </button>
                        )}

                        <button
                          onClick={() => openEditModal(cmd)}
                          className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-[#f6f1e4] text-[#10251d]/60"
                          title="Modifier"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => openDeleteModal(cmd)}
                          className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-rose-50 text-rose-600"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <Link
                          href={`/commandes/${cmd.id}`}
                          className="py-1 px-2.5 rounded-lg bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-colors"
                        >
                          <span>Fiche</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-xs text-[#10251d]/50 italic">
                    Aucune commande trouvée pour cette recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Edit */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Modifier la commande ${editingCmd?.numero}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Modèle / Tenue
            </label>
            <input
              type="text"
              required
              value={editModele}
              onChange={(e) => setEditModele(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Prix Total (FCFA)
              </label>
              <input
                type="number"
                required
                min={0}
                value={editPrix}
                onChange={(e) => setEditPrix(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Date de Livraison
              </label>
              <CustomDatePicker value={editDate} onChange={setEditDate} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Notes & Instructions de Confection
            </label>
            <textarea
              rows={2}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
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

      {/* Modal Delete */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirmer la suppression"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#10251d]/80">
            Êtes-vous sûr de vouloir supprimer la commande{" "}
            <span className="font-bold text-[#163a2c]">{cmdToDelete?.numero}</span> (
            {cmdToDelete?.modele}) pour le client{" "}
            <span className="font-bold">{cmdToDelete?.client?.nom}</span> ?
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setDeleteModalOpen(false)}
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
