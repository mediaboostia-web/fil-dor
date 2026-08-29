"use client";

import React from "react";
import Link from "next/link";
import { Bell, MessageCircle, Eye, AlertTriangle } from "lucide-react";
import { fmtDate, relLivraison, openWhatsApp } from "@/frontend/lib/utils";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";
import { useAlertesLivraison } from "@/frontend/hooks/useAlertesLivraison";
import { Skeleton } from "@/frontend/components/Skeleton";

export default function NotificationsPage() {
  const { atelierId, atelierNom } = useCurrentAtelier();
  const { alertes, loading } = useAlertesLivraison(atelierId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-600" />
          <span>Notifications</span>
        </h1>
        <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
          Commandes en retard ou dont la livraison approche — réglable dans Paramètres.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : alertes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {alertes.map((cmd) => (
            <div
              key={cmd.id}
              className="bg-white p-4 rounded-2xl border border-[#ece4cf] shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="truncate">
                  <p className="font-bold text-sm text-[#10251d] truncate">{cmd.client?.nom}</p>
                  <p className="text-[11px] text-[#10251d]/60 truncate">
                    {cmd.modele} • <span className="font-mono">{cmd.numero}</span>
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {relLivraison(cmd.date_livraison)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#ece4cf]">
                <span className="text-[11px] text-[#10251d]/50 font-mono">
                  Livraison : {fmtDate(cmd.date_livraison)}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const msg = `Bonjour ${cmd.client?.nom?.split(" ")[0]} 👋\nPoint sur votre commande *${cmd.modele}* chez ${atelierNom} :\nLivraison prévue : ${fmtDate(cmd.date_livraison)}.`;
                      openWhatsApp(cmd.client?.telephone || "", msg);
                    }}
                    className="p-1.5 rounded-lg bg-[#2e6b4f] text-white hover:bg-emerald-800 transition-colors shadow-sm"
                    title="Relancer sur WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={`/commandes/${cmd.id}`}
                    className="p-1.5 rounded-lg border border-[#ece4cf] hover:bg-[#163a2c] hover:text-white transition-colors"
                    title="Consulter la commande"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#ece4cf] space-y-2">
          <p className="text-4xl">🎉</p>
          <p className="text-xs text-[#10251d]/60">Aucune commande en retard ou urgente pour le moment.</p>
        </div>
      )}
    </div>
  );
}
