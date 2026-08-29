import { createClient } from "../supabase/client";
import type { Client } from "../types/database.types";
import { cacheGet, cacheSet, genLocalId, isLocalId } from "@/frontend/lib/offlineDb";
import { enqueueAction, isOfflineError, registerActionHandler } from "@/frontend/lib/offlineSync";

const remoteKey = (atelierId: string) => `clients:${atelierId}:remote`;
const pendingKey = (atelierId: string) => `clients:${atelierId}:pending`;

async function readRemoteCache(atelierId: string): Promise<Client[]> {
  return (await cacheGet<Client[]>(remoteKey(atelierId))) || [];
}
async function writeRemoteCache(atelierId: string, list: Client[]) {
  await cacheSet(remoteKey(atelierId), list);
}
async function readPending(atelierId: string): Promise<Client[]> {
  return (await cacheGet<Client[]>(pendingKey(atelierId))) || [];
}
async function writePending(atelierId: string, list: Client[]) {
  await cacheSet(pendingKey(atelierId), list);
}

async function patchClientInCaches(atelierId: string, id: string, patch: Partial<Client> | null) {
  const applyTo = (list: Client[]) =>
    patch === null ? list.filter((c) => c.id !== id) : list.map((c) => (c.id === id ? { ...c, ...patch } : c));
  await writeRemoteCache(atelierId, applyTo(await readRemoteCache(atelierId)));
  await writePending(atelierId, applyTo(await readPending(atelierId)));
}

/** Lecture rapide (cache uniquement, pas de requête réseau) pour affichage embarqué, ex. commandes.service. */
export async function getClientDisplay(atelierId: string, clientId: string): Promise<Client | undefined> {
  const [remote, pending] = await Promise.all([readRemoteCache(atelierId), readPending(atelierId)]);
  return [...pending, ...remote].find((c) => c.id === clientId);
}

/* ================= Lecture ================= */

export async function getClients(atelierId: string): Promise<Client[]> {
  const pending = await readPending(atelierId);
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("clients")
      .select("*, mesures(*)")
      .eq("atelier_id", atelierId)
      .order("nom", { ascending: true });

    if (error) throw error;
    const list = data || [];
    await writeRemoteCache(atelierId, list);
    return [...pending, ...list];
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    return [...pending, ...(await readRemoteCache(atelierId))];
  }
}

export async function getClientById(clientId: string): Promise<Client | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*, mesures(*)")
    .eq("id", clientId)
    .single();

  if (error) throw error;
  return data;
}

/* ================= Écriture (résilientes hors-ligne) ================= */

async function _remoteCreateClientWithMesures(
  atelierId: string,
  nom: string,
  telephone: string,
  notes?: string,
  mesures: Array<{ label: string; valeur: string }> = []
) {
  const supabase = createClient();

  const { data: newClient, error: clientErr } = await supabase
    .from("clients")
    .insert({ atelier_id: atelierId, nom, telephone, notes })
    .select()
    .single();

  if (clientErr) throw clientErr;

  if (mesures.length > 0) {
    const mesuresToInsert = mesures
      .filter((m) => m.valeur && m.valeur.trim() !== "")
      .map((m) => ({ client_id: newClient.id, atelier_id: atelierId, label: m.label, valeur: m.valeur }));

    if (mesuresToInsert.length > 0) {
      const { error: mesuresErr } = await supabase.from("mesures").insert(mesuresToInsert);
      if (mesuresErr) throw mesuresErr;
    }
  }

  return getClientById(newClient.id);
}

export async function createClientWithMesures(
  atelierId: string,
  nom: string,
  telephone: string,
  notes?: string,
  mesures: Array<{ label: string; valeur: string }> = []
): Promise<Client | null> {
  try {
    return await _remoteCreateClientWithMesures(atelierId, nom, telephone, notes, mesures);
  } catch (err) {
    if (!isOfflineError(err)) throw err;

    const tempId = genLocalId();
    const now = new Date().toISOString();
    const filled = mesures.filter((m) => m.valeur && m.valeur.trim() !== "");
    const optimistic: Client = {
      id: tempId,
      atelier_id: atelierId,
      nom,
      telephone,
      notes: notes || null,
      cree_le: now,
      mis_a_jour_le: now,
      mesures: filled.map((m, i) => ({
        id: `${tempId}-m${i}`,
        client_id: tempId,
        atelier_id: atelierId,
        label: m.label,
        valeur: m.valeur,
        mis_a_jour_le: now,
      })),
    };

    await writePending(atelierId, [optimistic, ...(await readPending(atelierId))]);
    await enqueueAction("createClient", { atelierId, nom, telephone, notes, mesures: filled, tempId });
    return optimistic;
  }
}

registerActionHandler("createClient", async (payload) => {
  const real = await _remoteCreateClientWithMesures(
    payload.atelierId,
    payload.nom,
    payload.telephone,
    payload.notes,
    payload.mesures
  );
  await patchClientInCaches(payload.atelierId, payload.tempId, null);
  if (real) {
    await writeRemoteCache(payload.atelierId, [real, ...(await readRemoteCache(payload.atelierId))]);
    return { tempId: payload.tempId, realId: real.id };
  }
});

async function _remoteUpdateClient(
  clientId: string,
  atelierId: string,
  updates: Partial<Client>,
  mesures?: Array<{ label: string; valeur: string }>
) {
  const supabase = createClient();

  const { error: updateErr } = await supabase
    .from("clients")
    .update({
      nom: updates.nom,
      telephone: updates.telephone,
      notes: updates.notes,
      mis_a_jour_le: new Date().toISOString(),
    })
    .eq("id", clientId)
    .eq("atelier_id", atelierId);

  if (updateErr) throw updateErr;

  if (mesures) {
    await supabase.from("mesures").delete().eq("client_id", clientId);

    const toInsert = mesures
      .filter((m) => m.valeur && m.valeur.trim() !== "")
      .map((m) => ({ client_id: clientId, atelier_id: atelierId, label: m.label, valeur: m.valeur }));

    if (toInsert.length > 0) {
      await supabase.from("mesures").insert(toInsert);
    }
  }

  return getClientById(clientId);
}

export async function updateClient(
  clientId: string,
  atelierId: string,
  updates: Partial<Client>,
  mesures?: Array<{ label: string; valeur: string }>
) {
  const patch: Partial<Client> = {
    nom: updates.nom,
    telephone: updates.telephone,
    notes: updates.notes,
    mis_a_jour_le: new Date().toISOString(),
    ...(mesures
      ? {
          mesures: mesures
            .filter((m) => m.valeur && m.valeur.trim() !== "")
            .map((m, i) => ({
              id: `${clientId}-m${i}`,
              client_id: clientId,
              atelier_id: atelierId,
              label: m.label,
              valeur: m.valeur,
              mis_a_jour_le: new Date().toISOString(),
            })),
        }
      : {}),
  };

  try {
    const result = await _remoteUpdateClient(clientId, atelierId, updates, mesures);
    await patchClientInCaches(atelierId, clientId, patch);
    return result;
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchClientInCaches(atelierId, clientId, patch);
    await enqueueAction("updateClient", { clientId, atelierId, updates, mesures });
  }
}

registerActionHandler("updateClient", async (payload, idMap) => {
  const clientId = idMap[payload.clientId] || payload.clientId;
  await _remoteUpdateClient(clientId, payload.atelierId, payload.updates, payload.mesures);
});

async function _remoteDeleteClient(clientId: string, atelierId: string) {
  const supabase = createClient();
  const { error } = await supabase.from("clients").delete().eq("id", clientId).eq("atelier_id", atelierId);
  if (error) throw error;
}

export async function deleteClient(clientId: string, atelierId: string) {
  try {
    await _remoteDeleteClient(clientId, atelierId);
    await patchClientInCaches(atelierId, clientId, null);
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchClientInCaches(atelierId, clientId, null);
    if (!isLocalId(clientId)) {
      await enqueueAction("deleteClient", { clientId, atelierId });
    }
  }
}

registerActionHandler("deleteClient", async (payload, idMap) => {
  const clientId = idMap[payload.clientId] || payload.clientId;
  await _remoteDeleteClient(clientId, payload.atelierId);
});
