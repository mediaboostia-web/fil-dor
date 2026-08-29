"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Scissors,
  Clock,
  CheckCircle2,
  TrendingUp,
  Receipt,
  Users,
  MessageCircle,
  Calendar,
  AlertCircle,
  Eye,
  ArrowRight,
  DollarSign,
  AlertTriangle,
  Bell,
} from "lucide-react";
import { getDashboardStats } from "@/backend/services/analytics.service";
import type { Commande } from "@/backend/types/database.types";
import { fmtF, fmtDate, relLivraison, openWhatsApp } from "@/frontend/lib/utils";
import { StatCardSkeleton, TableRowSkeleton } from "@/frontend/components/Skeleton";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

type Periode = "jour" | "semaine" | "mois" | "tout";

const PERIODES: { value: Periode; label: string }[] = [
  { value: "jour", label: "Aujourd'hui" },
  { value: "semaine", label: "Cette semaine" },
  { value: "mois", label: "Ce mois" },
  { value: "tout", label: "Tout" },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Bonjour";
  if (h >= 12 && h < 18) return "Bon après-midi";
  return "Bonsoir";
}

function estDansLaPeriode(dateISO: string, periode: Periode): boolean {
  if (periode === "tout") return true;
  const d = new Date(dateISO);
  const now = new Date();
  if (periode === "jour") {
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }
  if (periode === "mois") {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  // semaine : 7 derniers jours glissants
  const diffJours = (now.getTime() - d.getTime()) / 86400000;
  return diffJours >= 0 && diffJours <= 7;
}

function aggregerCommandes(commandes: Commande[]) {
  const now = new Date();
  let encoursCount = 0;
  let pretesCount = 0;
  let commandesCeMois = 0;
  let caTotal = 0;
  let montantPaye = 0;

  commandes.forEach((cmd) => {
    if (cmd.statut === "encours") encoursCount++;
    if (cmd.statut === "prete") pretesCount++;

    const d = new Date(cmd.cree_le);
    if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
      commandesCeMois++;
    }

    caTotal += Number(cmd.prix || 0);
    montantPaye += (cmd.paiements || []).reduce((s, p) => s + Number(p.montant || 0), 0);
  });

  return {
    encoursCount,
    pretesCount,
    totalCommandes: commandes.length,
    commandesCeMois,
    caTotal,
    montantPaye,
    montantRestant: Math.max(0, caTotal - montantPaye),
    commandesRecentes: commandes.slice(0, 8),
    commandesUrgentes: commandes.filter((c) => c.statut === "prete"),
  };
}

export default function DashboardPage() {
  const { atelierId, atelierNom, profile } = useCurrentAtelier();

  const [loading, setLoading] = useState(true);
  const [periode, setPeriode] = useState<Periode>("tout");
  const [allCommandes, setAllCommandes] = useState<Commande[]>([]);

  useEffect(() => {
    async function load() {
      if (!atelierId) return;
      try {
        const data = await getDashboardStats(atelierId);
        setAllCommandes(data.commandes || []);
      } catch {
        // En cas d'atelier neuf
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [atelierId]);

  const commandesPeriode = allCommandes.filter((c) => estDansLaPeriode(c.cree_le, periode));
  const stats = aggregerCommandes(commandesPeriode);

  const prenom = (profile?.nom_complet || atelierNom || "").split(" ")[0];

  const sendWhatsAppNotification = (cmd: Commande) => {
    const msg = `Bonjour ${cmd.client?.nom?.split(" ")[0]} 👋\nPoint sur votre commande *${cmd.modele}* chez ${atelierNom} :\nLivraison prévue : ${fmtDate(cmd.date_livraison)}.`;
    openWhatsApp(cmd.client?.telephone || "", msg);
  };

  const pctRecouvrement =
    stats.caTotal > 0 ? Math.round((stats.montantPaye / stats.caTotal) * 100) : 100;

  // Calcul des commandes en alerte de délai
  const now = new Date();
  const alertesDelais = (stats.commandesRecentes || []).filter((c) => {
    if (c.statut === "livree") return false;
    const diff = new Date(c.date_livraison).getTime() - now.getTime();
    return diff <= 2 * 86400000; // <= 2 jours ou en retard
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* En-tête du Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#ece4cf]">
        <div>
          <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
            {getGreeting()}, {prenom} 👋
          </h1>
          <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
            Atelier : <span className="font-bold text-[#163a2c]">{atelierNom}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/commandes"
            className="py-2.5 px-4 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] font-bold text-xs hover:bg-[#f6f1e4] transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>Mes Commandes</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#163a2c]" />
          </Link>
        </div>
      </div>

      {/* Filtre de période */}
      <div className="flex flex-wrap items-center gap-1.5 -mt-2">
        {PERIODES.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriode(p.value)}
            className={`py-1.5 px-3.5 rounded-full text-xs font-bold transition-all ${
              periode === p.value
                ? "bg-[#163a2c] text-white shadow-sm"
                : "bg-white text-[#10251d]/70 border border-[#ece4cf] hover:bg-[#f6f1e4]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 4 STATS CARDS AVEC SKELETON */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 : En Confection */}
          <div className="bg-white p-5 rounded-2xl border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:border-[#163a2c] transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#10251d]/60">
                En Confection
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                <Scissors className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-[#10251d]">{stats.encoursCount}</p>
            <p className="text-[11px] text-[#10251d]/50">Tenues actuellement sur la table de coupe</p>
          </div>

          {/* Card 2 : Prêtes à Livrer */}
          <div className="bg-white p-5 rounded-2xl border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:border-[#163a2c] transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#10251d]/60">
                Prêtes à Livrer
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#2e6b4f] flex items-center justify-center font-bold">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-[#2e6b4f]">{stats.pretesCount}</p>
            <p className="text-[11px] text-[#10251d]/50">En attente de retrait par les clients</p>
          </div>

          {/* Card 3 : Volume Total */}
          <div className="bg-white p-5 rounded-2xl border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:border-[#163a2c] transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#10251d]/60">
                Commandes Globales
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#f6f1e4] text-[#163a2c] flex items-center justify-center font-bold">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-[#10251d]">{stats.totalCommandes}</p>
            <p className="text-[11px] text-[#10251d]/50">
              <span className="font-bold text-[#163a2c]">+{stats.commandesCeMois}</span> ce mois-ci
            </p>
          </div>

          {/* Card 4 : Recouvrement Trésorerie */}
          <div className="bg-white p-5 rounded-2xl border border-[#ece4cf] shadow-[0_1px_3px_rgba(16,37,29,0.03)] hover:border-[#163a2c] transition-all space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#10251d]/60">
                Trésorerie Encaissée
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-[#10251d]">{fmtF(stats.montantPaye)}</p>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-[#10251d]/50 font-bold">
                <span>Recouvrement</span>
                <span>{pctRecouvrement}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#f6f1e4] overflow-hidden">
                <div
                  className="h-full bg-[#2e6b4f] rounded-full transition-all duration-500"
                  style={{ width: `${pctRecouvrement}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grille Alertes Délais & Commandes Récentes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne Gauche : Alertes Délais Clients (En Jours) */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[#ece4cf] pb-2.5">
              <h2 className="font-bold text-xs uppercase tracking-wider text-[#10251d] flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Alertes Délais Clients</span>
              </h2>
              {alertesDelais.length > 0 && (
                <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  {alertesDelais.length} urgente(s)
                </span>
              )}
            </div>

            {alertesDelais.length > 0 ? (
              <div className="space-y-2.5">
                {alertesDelais.slice(0, 5).map((cmd) => (
                  <div
                    key={cmd.id}
                    className="p-3 rounded-xl bg-[#fdfbf7] border border-[#ece4cf] flex items-center justify-between"
                  >
                    <div className="truncate pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-[#10251d] truncate">
                          {cmd.client?.nom}
                        </span>
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                          {relLivraison(cmd.date_livraison)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#10251d]/60 truncate mt-0.5">
                        {cmd.modele} • <span className="font-mono">{cmd.numero}</span>
                      </p>
                    </div>

                    <button
                      onClick={() => sendWhatsAppNotification(cmd)}
                      className="p-2 rounded-lg bg-[#2e6b4f] text-white hover:bg-emerald-800 transition-colors shadow-sm shrink-0"
                      title="Relancer sur WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#10251d]/40 italic text-center py-4">
                Aucune échéance urgente à signaler.
              </p>
            )}
          </div>
        </div>

        {/* Colonne Droite : Dernières Commandes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-5 border border-[#ece4cf] shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[#ece4cf] pb-2.5">
              <h2 className="font-bold text-xs uppercase tracking-wider text-[#10251d]">
                Dernières Commandes
              </h2>
              <Link
                href="/commandes"
                className="text-xs font-bold text-[#163a2c] hover:underline flex items-center gap-1"
              >
                <span>Voir le Kanban</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ece4cf] text-[10px] font-bold uppercase text-[#10251d]/50 tracking-wider">
                    <th className="pb-2">N° Commande</th>
                    <th className="pb-2">Client</th>
                    <th className="pb-2">Modèle</th>
                    <th className="pb-2">Livraison</th>
                    <th className="pb-2">Prix</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ece4cf]/60">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} />)
                  ) : stats.commandesRecentes.length > 0 ? (
                    stats.commandesRecentes.slice(0, 6).map((cmd) => (
                      <tr key={cmd.id} className="hover:bg-[#fdfbf7] transition-colors">
                        <td className="py-2.5 font-mono font-bold text-[#163a2c]">{cmd.numero}</td>
                        <td className="py-2.5 font-semibold text-[#10251d]">{cmd.client?.nom}</td>
                        <td className="py-2.5 font-medium text-[#10251d] max-w-xs truncate">
                          {cmd.modele}
                        </td>
                        <td className="py-2.5">
                          <span className="font-bold text-[#163a2c]">
                            {relLivraison(cmd.date_livraison)}
                          </span>
                        </td>
                        <td className="py-2.5 font-bold text-[#10251d]">{fmtF(cmd.prix)}</td>
                        <td className="py-2.5 text-right">
                          <Link
                            href={`/commandes/${cmd.id}`}
                            className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-[#163a2c] hover:text-white transition-colors inline-block"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-[#10251d]/50 italic">
                        Aucune commande enregistrée pour l'instant.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
