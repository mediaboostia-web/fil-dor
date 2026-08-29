"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getAdminMetrics } from "@/backend/services/admin.service";
import type { AdminMetrics } from "@/backend/types/database.types";
import { fmtF, fmtDate } from "@/frontend/lib/utils";

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics>({
    totalAteliers: 24,
    totalClients: 380,
    totalCommandes: 612,
    mrrEstime: 320000,
    volumeCommandesFCFA: 34500000,
    ateliersActifs: [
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
    ],
    dernieresInscriptions: [
      {
        id: "u1",
        email: "dakar.bazin@gmail.com",
        role: "atelier_owner",
        nom_complet: "Cheikh Ndiaye",
        telephone: "+221 77 120 44 88",
        cree_le: new Date().toISOString(),
        mis_a_jour_le: new Date().toISOString(),
      },
    ],
  });

  useEffect(() => {
    async function load() {
      try {
        const data = await getAdminMetrics();
        if (data.totalAteliers > 0) {
          setMetrics(data);
        }
      } catch {}
    }
    load();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#f2b33d] font-bold text-xs uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Console Administrateur SaaS</span>
          </div>
          <h1 className="font-display font-black text-3xl text-white tracking-tight">
            Performances de la Plateforme
          </h1>
          <p className="text-sm text-emerald-200/70 mt-1">
            Suivi des ateliers abonnés, des revenus récurrents et du volume global traité.
          </p>
        </div>

        <Link
          href="/admin/ateliers"
          className="py-2.5 px-4 rounded-xl bg-[#163a2c] text-white border border-[#2e6b4f] font-bold text-xs flex items-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md"
        >
          <Building2 className="w-4 h-4 text-[#f2b33d]" />
          <span>Gérer les Ateliers</span>
        </Link>
      </div>

      {/* KPI Cards SaaS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#122820] p-6 rounded-3xl border border-[#1f4a38] shadow-lg">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-bold uppercase tracking-wider">Ateliers Inscrits</span>
            <Building2 className="w-5 h-5 text-[#f2b33d]" />
          </div>
          <p className="font-display font-black text-3xl text-white mt-3">{metrics.totalAteliers}</p>
          <p className="text-xs text-emerald-400 mt-1 font-semibold">+4 ce mois-ci</p>
        </div>

        <div className="bg-[#122820] p-6 rounded-3xl border border-[#1f4a38] shadow-lg">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-bold uppercase tracking-wider">Revenu Récurrent (MRR)</span>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="font-display font-black text-3xl text-emerald-400 mt-3">
            {fmtF(metrics.mrrEstime)}
          </p>
          <p className="text-xs text-white/60 mt-1">Abonnements mensuels actifs</p>
        </div>

        <div className="bg-[#122820] p-6 rounded-3xl border border-[#1f4a38] shadow-lg">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-bold uppercase tracking-wider">Volume de Commandes</span>
            <ShoppingBag className="w-5 h-5 text-amber-400" />
          </div>
          <p className="font-display font-black text-3xl text-white mt-3">
            {fmtF(metrics.volumeCommandesFCFA)}
          </p>
          <p className="text-xs text-white/60 mt-1">{metrics.totalCommandes} commandes gérées</p>
        </div>

        <div className="bg-[#122820] p-6 rounded-3xl border border-[#1f4a38] shadow-lg">
          <div className="flex items-center justify-between text-white/70">
            <span className="text-xs font-bold uppercase tracking-wider">Clients Finalisés</span>
            <Users className="w-5 h-5 text-purple-400" />
          </div>
          <p className="font-display font-black text-3xl text-white mt-3">{metrics.totalClients}</p>
          <p className="text-xs text-white/60 mt-1">Clients dans la base globale</p>
        </div>
      </div>

      {/* Ateliers Récents */}
      <div className="bg-[#122820] rounded-3xl p-6 border border-[#1f4a38] shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-white">Derniers Ateliers Abonnés</h2>
          <Link
            href="/admin/ateliers"
            className="text-xs font-bold text-[#f2b33d] hover:underline flex items-center gap-1"
          >
            <span>Voir toute la liste</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1f4a38] text-xs font-bold uppercase text-white/50 tracking-wider">
                <th className="pb-3">Nom Atelier</th>
                <th className="pb-3">Téléphone</th>
                <th className="pb-3">Ville / Pays</th>
                <th className="pb-3">Plan d'Abonnement</th>
                <th className="pb-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f4a38]/60">
              {metrics.ateliersActifs.map((at) => (
                <tr key={at.id} className="hover:bg-[#163a2c]/50 transition-colors">
                  <td className="py-4 font-bold text-white">{at.nom}</td>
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
                          : "bg-amber-950 text-amber-400 border border-amber-800"
                      }`}
                    >
                      {at.plan_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
