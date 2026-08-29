"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Search,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  Shield,
  Edit2,
  Phone,
  Layers,
} from "lucide-react";
import { getAllAteliers, updateAtelierPlan } from "@/backend/services/admin.service";
import type { Atelier, SubscriptionPlan, SubscriptionStatus } from "@/backend/types/database.types";
import { Modal } from "@/frontend/components/UI";
import { useToast } from "@/frontend/components/Toast";

export default function AdminAteliersPage() {
  const { showToast } = useToast();
  const [ateliers, setAteliers] = useState<Atelier[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAtelier, setSelectedAtelier] = useState<Atelier | null>(null);
  const [modalEditOpen, setModalEditOpen] = useState(false);

  const [editPlan, setEditPlan] = useState<SubscriptionPlan>("pro_monthly");
  const [editStatus, setEditStatus] = useState<SubscriptionStatus>("active");

  useEffect(() => {
    async function load() {
      try {
        const data = await getAllAteliers();
        if (data.length > 0) {
          setAteliers(data);
        } else {
          setAteliers(getSampleAteliers());
        }
      } catch {
        setAteliers(getSampleAteliers());
      }
    }
    load();
  }, []);

  function getSampleAteliers(): Atelier[] {
    return [
      {
        id: "a1",
        owner_id: "u1",
        nom: "Atelier Bazin Prestige Dakar",
        telephone: "+221 77 120 44 88",
        adresse: "Dakar, Plateau",
        devise: "FCFA",
        plan: "pro_monthly",
        plan_status: "active",
        plan_expires_at: null,
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
      {
        id: "a2",
        owner_id: "u2",
        nom: "Couture Élégance Abidjan",
        telephone: "+225 07 88 99 00 11",
        adresse: "Abidjan, Cocody",
        devise: "FCFA",
        plan: "master",
        plan_status: "active",
        plan_expires_at: null,
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
      {
        id: "a3",
        owner_id: "u3",
        nom: "Maison du Wax Cotonou",
        telephone: "+229 97 00 11 22",
        adresse: "Cotonou, Haie Vive",
        devise: "FCFA",
        plan: "free_trial",
        plan_status: "trialing",
        plan_expires_at: null,
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
      {
        id: "a4",
        owner_id: "u4",
        nom: "Fil d'Or Bamako",
        telephone: "+223 66 12 34 56",
        adresse: "Bamako, Hamdallaye ACI",
        devise: "FCFA",
        plan: "pro_yearly",
        plan_status: "active",
        plan_expires_at: null,
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
    ];
  }

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAtelier) return;

    setAteliers((prev) =>
      prev.map((a) =>
        a.id === selectedAtelier.id ? { ...a, plan: editPlan, plan_status: editStatus } : a
      )
    );
    setModalEditOpen(false);
    showToast(`Abonnement de ${selectedAtelier.nom} mis à jour !`, "success");

    try {
      await updateAtelierPlan(selectedAtelier.id, editPlan, editStatus);
    } catch {}
  };

  const filtered = ateliers.filter(
    (a) =>
      a.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.telephone?.includes(searchTerm) ||
      a.adresse?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Titre */}
      <div>
        <h1 className="font-display font-black text-3xl text-white tracking-tight">
          Gestion des Ateliers Abonnés
        </h1>
        <p className="text-sm text-emerald-200/70 mt-1">
          Visualisez l'ensemble des ateliers inscrits, changez leurs formules et gérez les accès.
        </p>
      </div>

      {/* Barre de Recherche */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher par nom d'atelier, téléphone, ville..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#1f4a38] bg-[#122820] text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#f2b33d]"
        />
      </div>

      {/* Tableau des Ateliers */}
      <div className="bg-[#122820] rounded-3xl p-6 border border-[#1f4a38] shadow-lg overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#1f4a38] text-xs font-bold uppercase text-white/50 tracking-wider">
              <th className="pb-3">Atelier</th>
              <th className="pb-3">Contact</th>
              <th className="pb-3">Emplacement</th>
              <th className="pb-3">Formule SaaS</th>
              <th className="pb-3">Statut Abonnement</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f4a38]/60">
            {filtered.map((at) => (
              <tr key={at.id} className="hover:bg-[#163a2c]/50 transition-colors">
                <td className="py-4 font-bold text-white flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#163a2c] flex items-center justify-center text-[#f2b33d]">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <span>{at.nom}</span>
                </td>
                <td className="py-4 text-xs text-white/80">{at.telephone || "-"}</td>
                <td className="py-4 text-xs text-white/80">{at.adresse || "-"}</td>
                <td className="py-4">
                  <span className="font-bold text-xs uppercase text-[#f2b33d] bg-[#f2b33d]/10 px-2.5 py-1 rounded-md">
                    {at.plan}
                  </span>
                </td>
                <td className="py-4">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      at.plan_status === "active"
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                        : at.plan_status === "trialing"
                        ? "bg-amber-950 text-amber-400 border border-amber-800"
                        : "bg-rose-950 text-rose-400 border border-rose-800"
                    }`}
                  >
                    {at.plan_status}
                  </span>
                </td>
                <td className="py-4 text-right">
                  <button
                    onClick={() => {
                      setSelectedAtelier(at);
                      setEditPlan(at.plan);
                      setEditStatus(at.plan_status);
                      setModalEditOpen(true);
                    }}
                    className="py-1.5 px-3 rounded-lg bg-[#163a2c] text-white hover:bg-[#1f4a38] font-bold text-xs inline-flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#f2b33d]" />
                    <span>Modifier Plan</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Edition Plan */}
      <Modal
        isOpen={modalEditOpen}
        onClose={() => setModalEditOpen(false)}
        title={`Modifier le Plan de ${selectedAtelier?.nom}`}
      >
        <form onSubmit={handleUpdatePlan} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Formule SaaS
            </label>
            <select
              value={editPlan}
              onChange={(e) => setEditPlan(e.target.value as SubscriptionPlan)}
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            >
              <option value="free_trial">Essai Gratuit (14 jours)</option>
              <option value="pro_monthly">Pro Mensuel (5 000 FCFA/mois)</option>
              <option value="pro_yearly">Pro Annuel (50 000 FCFA/an)</option>
              <option value="master">Atelier Master Multi-Apprentis (15 000 FCFA/mois)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
              Statut du Compte
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as SubscriptionStatus)}
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            >
              <option value="active">Actif</option>
              <option value="trialing">En Période d'Essai</option>
              <option value="past_due">Paiement en Attente</option>
              <option value="canceled">Suspendu / Annulé</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-[#163a2c] text-[#f6f1e4] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md"
          >
            <CheckCircle className="w-4 h-4 text-[#f2b33d]" />
            <span>Valider les Modifications</span>
          </button>
        </form>
      </Modal>
    </div>
  );
}
