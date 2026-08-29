"use client";

import React, { type ReactNode } from "react";
import { X } from "lucide-react";
import type { StatutCommande, StatutDevis } from "@/backend/types/database.types";

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-md",
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div
        className={`w-full ${maxWidth} bg-[#fffdf4] rounded-2xl shadow-2xl border border-[#ece4cf] overflow-hidden flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ece4cf] bg-[#f6f1e4]">
          <h3 className="font-display font-bold text-lg text-[#10251d]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#10251d]/60 hover:text-[#10251d] hover:bg-[#ece4cf] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function StatutBadge({ statut }: { statut: StatutCommande }) {
  const config = {
    nouvelle: {
      label: "Nouvelle",
      bg: "bg-[#e0ecf5] text-[#2b5e8a] border-[#b8d5ec]",
      dot: "bg-[#4a86b8]",
    },
    encours: {
      label: "En cours",
      bg: "bg-amber-100 text-amber-900 border-amber-300",
      dot: "bg-[#d89b2f]",
    },
    prete: {
      label: "Prête",
      bg: "bg-emerald-100 text-emerald-900 border-emerald-300",
      dot: "bg-[#2e6b4f]",
    },
    livree: {
      label: "Livrée",
      bg: "bg-[#ece4cf] text-[#10251d]/70 border-[#d9ccb0]",
      dot: "bg-slate-500",
    },
  }[statut] || {
    label: statut,
    bg: "bg-gray-100 text-gray-800 border-gray-300",
    dot: "bg-gray-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

export function DevisBadge({ statut }: { statut: StatutDevis }) {
  const config = {
    brouillon: { label: "Brouillon", bg: "bg-gray-100 text-gray-700 border-gray-300" },
    envoye: { label: "Envoyé", bg: "bg-blue-100 text-blue-800 border-blue-300" },
    accepte: { label: "Accepté", bg: "bg-emerald-100 text-emerald-800 border-emerald-300" },
    refuse: { label: "Refusé", bg: "bg-rose-100 text-rose-800 border-rose-300" },
    converti: { label: "Converti en Commande", bg: "bg-purple-100 text-purple-800 border-purple-300" },
  }[statut] || { label: statut, bg: "bg-gray-100 text-gray-800 border-gray-300" };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg}`}>
      {config.label}
    </span>
  );
}
