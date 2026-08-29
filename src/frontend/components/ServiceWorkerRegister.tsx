"use client";

import { useEffect } from "react";

/**
 * Enregistre le service worker de mise en cache de l'habillage (app shell).
 * Uniquement en production : en dev, un SW casserait le hot-reload de Next.js.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return null;
}
