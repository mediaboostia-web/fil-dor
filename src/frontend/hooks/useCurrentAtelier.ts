"use client";

import { useEffect, useState } from "react";
import { getCurrentProfile } from "@/backend/services/auth.service";
import type { Atelier, Profile } from "@/backend/types/database.types";

export function useCurrentAtelier() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [atelier, setAtelier] = useState<Atelier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const p = await getCurrentProfile();
        if (cancelled) return;

        if (p) {
          setProfile(p);
          if (p.ateliers && Array.isArray(p.ateliers) && p.ateliers.length > 0) {
            setAtelier(p.ateliers[0]);
          } else if (p.ateliers && !Array.isArray(p.ateliers)) {
            setAtelier(p.ateliers as Atelier);
          } else {
            setError(true);
          }
        } else {
          // Pas de session locale : le middleware aurait dû rediriger vers /login.
          setError(true);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    profile,
    atelier,
    atelierId: atelier?.id || "",
    atelierNom: atelier?.nom || "Atelier Fil d'Or",
    loading,
    error,
  };
}
