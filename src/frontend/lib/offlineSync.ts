/**
 * Offline sync engine for Fil d'Or.
 *
 * Data services (commandes.service.ts, clients.service.ts) register a handler
 * per queued action type via registerActionHandler(). This module never
 * imports the services directly, to avoid a circular import — it only knows
 * how to store/replay generic {type, payload} actions in order.
 */

import { queueAdd, queueGetAll, queueRemove, isLocalId } from "./offlineDb";

export type IdMap = Record<string, string>;

export type ActionHandlerResult = { tempId?: string; realId?: string } | void;

type ActionHandler = (payload: any, idMap: IdMap) => Promise<ActionHandlerResult>;

const handlers = new Map<string, ActionHandler>();

export function registerActionHandler(type: string, handler: ActionHandler) {
  handlers.set(type, handler);
}

export function isOnline(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function isOfflineError(err: any): boolean {
  if (!isOnline()) return true;
  const msg = String(err?.message || err || "").toLowerCase();
  return (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed") ||
    (err?.name === "TypeError" && msg.includes("fetch"))
  );
}

export async function enqueueAction<T>(type: string, payload: T): Promise<void> {
  await queueAdd(type, payload);
  emit("pending-change");
}

export async function getPendingCount(): Promise<number> {
  const items = await queueGetAll();
  return items.length;
}

/** Extracts any not-yet-synced local ("local-xxx") ids a queued action depends on. */
function extractTempRefs(type: string, payload: any): string[] {
  const refs: string[] = [];
  const maybe = (v: any) => {
    if (isLocalId(v)) refs.push(v);
  };
  switch (type) {
    case "createCommande":
      maybe(payload?.clientId);
      break;
    case "updateStatutCommande":
    case "updateCommandeDetails":
    case "deleteCommande":
    case "addPaiement":
    case "markNotifiee":
      maybe(payload?.id);
      break;
    case "updateClient":
    case "deleteClient":
      maybe(payload?.clientId);
      break;
    default:
      break;
  }
  return refs;
}

let flushing = false;

export async function flushQueue(): Promise<{ synced: number; remaining: number }> {
  if (flushing || !isOnline()) {
    return { synced: 0, remaining: await getPendingCount() };
  }
  flushing = true;
  let synced = 0;
  const idMap: IdMap = {};
  try {
    const items = await queueGetAll();
    for (const item of items) {
      const unresolved = extractTempRefs(item.type, item.payload).filter((r) => !(r in idMap));
      if (unresolved.length > 0) continue; // dépend d'une action pas encore synchronisée dans cette passe

      const handler = handlers.get(item.type);
      if (!handler) {
        // Type d'action inconnu (ancienne version) : on l'ignore pour ne pas bloquer la file.
        await queueRemove(item.id);
        continue;
      }

      try {
        const result = await handler(item.payload, idMap);
        if (result?.tempId && result?.realId) idMap[result.tempId] = result.realId;
        await queueRemove(item.id);
        synced++;
      } catch (err) {
        if (!isOnline()) break; // vraiment hors-ligne : on arrête, on réessaiera plus tard
        // erreur ponctuelle (serveur, conflit...) : on laisse l'action en attente et on continue les autres
        console.error(`[offline-sync] échec de synchro pour "${item.type}"`, err);
      }
    }
  } finally {
    flushing = false;
  }
  const remaining = await getPendingCount();
  if (synced > 0 || remaining === 0) emit("sync", { synced, remaining });
  emit("pending-change");
  return { synced, remaining };
}

/* ================= Petit bus d'événements (pas de dépendance externe) ================= */

type Listener = (detail: any) => void;
const listeners: Record<string, Set<Listener>> = {};

function emit(event: string, detail: any = {}) {
  listeners[event]?.forEach((fn) => fn(detail));
}

export function onOfflineSyncEvent(event: "pending-change" | "sync", fn: Listener): () => void {
  (listeners[event] ||= new Set()).add(fn);
  return () => listeners[event]?.delete(fn);
}

let initialized = false;

/** À appeler une seule fois côté client (ex: dans le layout atelier). */
export function initOfflineSync() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  window.addEventListener("online", () => {
    flushQueue();
  });

  // Filet de sécurité : certains navigateurs/réseaux ne déclenchent pas
  // toujours l'événement "online" de façon fiable.
  const interval = window.setInterval(() => {
    if (isOnline()) flushQueue();
  }, 45000);

  // Tentative immédiate au montage (ex: items en attente d'une session précédente).
  flushQueue();

  window.addEventListener("beforeunload", () => window.clearInterval(interval));
}
