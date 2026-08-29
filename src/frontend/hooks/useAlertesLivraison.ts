"use client";

import { useEffect, useState } from "react";
import { getCommandes } from "@/backend/services/commandes.service";
import type { Commande } from "@/backend/types/database.types";

/**
 * Commandes non livrées, en retard ou dont la livraison approche
 * (seuil réglable via "fildor_alerte_jours" dans les Paramètres).
 */
export function useAlertesLivraison(atelierId: string) {
  const [alertes, setAlertes] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadAlertes() {
      if (!atelierId) return;
      try {
        const cmds = await getCommandes(atelierId);
        const now = new Date();
        const thresholdDays = parseInt(localStorage.getItem("fildor_alerte_jours") || "2", 10);
        const thresholdMs = thresholdDays * 86400000;

        const urgent = cmds.filter((c) => {
          if (c.statut === "livree") return false;
          const due = new Date(c.date_livraison);
          const diff = due.getTime() - now.getTime();
          return diff <= thresholdMs;
        });

        if (!cancelled) setAlertes(urgent);
      } catch {
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAlertes();
    const interval = setInterval(loadAlertes, 60000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [atelierId]);

  return { alertes, loading };
}
