import { createClient } from "../supabase/client";
import type { Commande, StatutCommande, ModePaiement, Paiement, PhotoTissu } from "../types/database.types";
import { cacheGet, cacheSet, genLocalId, isLocalId } from "@/frontend/lib/offlineDb";
import { enqueueAction, isOfflineError, registerActionHandler } from "@/frontend/lib/offlineSync";
import { getClientDisplay } from "./clients.service";

const remoteKey = (atelierId: string) => `commandes:${atelierId}:remote`;
const pendingKey = (atelierId: string) => `commandes:${atelierId}:pending`;

async function readRemoteCache(atelierId: string): Promise<Commande[]> {
  return (await cacheGet<Commande[]>(remoteKey(atelierId))) || [];
}
async function writeRemoteCache(atelierId: string, list: Commande[]) {
  await cacheSet(remoteKey(atelierId), list);
}
async function readPending(atelierId: string): Promise<Commande[]> {
  return (await cacheGet<Commande[]>(pendingKey(atelierId))) || [];
}
async function writePending(atelierId: string, list: Commande[]) {
  await cacheSet(pendingKey(atelierId), list);
}

async function patchCommandeInCaches(atelierId: string, id: string, patch: Partial<Commande> | null) {
  const applyTo = (list: Commande[]) =>
    patch === null ? list.filter((c) => c.id !== id) : list.map((c) => (c.id === id ? { ...c, ...patch } : c));
  await writeRemoteCache(atelierId, applyTo(await readRemoteCache(atelierId)));
  await writePending(atelierId, applyTo(await readPending(atelierId)));
}

async function appendPaiementInCaches(atelierId: string, commandeId: string, paiement: Paiement) {
  const applyTo = (list: Commande[]) =>
    list.map((c) => (c.id === commandeId ? { ...c, paiements: [...(c.paiements || []), paiement] } : c));
  await writeRemoteCache(atelierId, applyTo(await readRemoteCache(atelierId)));
  await writePending(atelierId, applyTo(await readPending(atelierId)));
}

/* ================= Lecture ================= */

export async function getCommandes(atelierId: string): Promise<Commande[]> {
  const pending = await readPending(atelierId);
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("commandes")
      .select("*, client:clients(*), paiements(*), photos:photos_tissus(*)")
      .eq("atelier_id", atelierId)
      .order("cree_le", { ascending: false });

    if (error) throw error;
    const list = data || [];
    await writeRemoteCache(atelierId, list);
    return [...pending, ...list];
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    return [...pending, ...(await readRemoteCache(atelierId))];
  }
}

async function _remoteGetCommandeById(id: string): Promise<Commande | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("commandes")
    .select("*, client:clients(*, mesures(*)), paiements(*), photos:photos_tissus(*)")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

/** atelierId est optionnel mais nécessaire pour retomber sur le cache hors-ligne. */
export async function getCommandeById(id: string, atelierId?: string): Promise<Commande | null> {
  if (!isLocalId(id)) {
    try {
      return await _remoteGetCommandeById(id);
    } catch (err) {
      if (!isOfflineError(err) || !atelierId) throw err;
    }
  }
  if (!atelierId) return null;
  const [pending, remote] = await Promise.all([readPending(atelierId), readRemoteCache(atelierId)]);
  return [...pending, ...remote].find((c) => c.id === id) || null;
}

/* ================= Écriture (résilientes hors-ligne) ================= */

type CreateCommandeData = {
  numero: string;
  modele: string;
  prix: number;
  date_livraison: string;
  note?: string;
  acompte?: { montant: number; mode: ModePaiement };
  photos?: Array<{ url: string; label?: string }>;
};

async function _remoteCreateCommande(atelierId: string, clientId: string, data: CreateCommandeData) {
  const supabase = createClient();

  const { data: newCmd, error: cmdErr } = await supabase
    .from("commandes")
    .insert({
      atelier_id: atelierId,
      client_id: clientId,
      numero: data.numero,
      modele: data.modele,
      prix: data.prix,
      date_livraison: data.date_livraison,
      note: data.note,
      statut: "nouvelle",
    })
    .select()
    .single();

  if (cmdErr) throw cmdErr;

  if (data.acompte && data.acompte.montant > 0) {
    await supabase.from("paiements").insert({
      atelier_id: atelierId,
      commande_id: newCmd.id,
      montant: data.acompte.montant,
      mode: data.acompte.mode,
    });
  }

  if (data.photos && data.photos.length > 0) {
    const photosToInsert = data.photos.map((p) => ({
      atelier_id: atelierId,
      commande_id: newCmd.id,
      url: p.url,
      label: p.label || "Tissu principal",
    }));

    await supabase.from("photos_tissus").insert(photosToInsert);
  }

  return _remoteGetCommandeById(newCmd.id);
}

export async function createCommande(
  atelierId: string,
  clientId: string,
  data: CreateCommandeData
): Promise<Commande | null> {
  try {
    return await _remoteCreateCommande(atelierId, clientId, data);
  } catch (err) {
    if (!isOfflineError(err)) throw err;

    const tempId = genLocalId();
    const now = new Date().toISOString();
    const client = await getClientDisplay(atelierId, clientId);

    const optimistic: Commande = {
      id: tempId,
      atelier_id: atelierId,
      client_id: clientId,
      devis_id: null,
      numero: data.numero,
      modele: data.modele,
      prix: data.prix,
      statut: "nouvelle",
      date_livraison: data.date_livraison,
      note: data.note || null,
      notifiee: false,
      cree_le: now,
      mis_a_jour_le: now,
      client,
      paiements:
        data.acompte && data.acompte.montant > 0
          ? [
              {
                id: genLocalId(),
                atelier_id: atelierId,
                commande_id: tempId,
                montant: data.acompte.montant,
                mode: data.acompte.mode,
                reference_transaction: null,
                cree_le: now,
              },
            ]
          : [],
      photos: (data.photos || []).map(
        (p): PhotoTissu => ({
          id: genLocalId(),
          atelier_id: atelierId,
          commande_id: tempId,
          devis_id: null,
          url: p.url,
          label: p.label || "Tissu principal",
          cree_le: now,
        })
      ),
    };

    await writePending(atelierId, [optimistic, ...(await readPending(atelierId))]);
    await enqueueAction("createCommande", { atelierId, clientId, data, tempId });
    return optimistic;
  }
}

registerActionHandler("createCommande", async (payload, idMap) => {
  const clientId = idMap[payload.clientId] || payload.clientId;
  const real = await _remoteCreateCommande(payload.atelierId, clientId, payload.data);
  await patchCommandeInCaches(payload.atelierId, payload.tempId, null);
  if (real) {
    await writeRemoteCache(payload.atelierId, [real, ...(await readRemoteCache(payload.atelierId))]);
    return { tempId: payload.tempId, realId: real.id };
  }
});

async function _remoteUpdateStatutCommande(id: string, atelierId: string, statut: StatutCommande) {
  const supabase = createClient();
  const { error } = await supabase
    .from("commandes")
    .update({ statut, mis_a_jour_le: new Date().toISOString() })
    .eq("id", id)
    .eq("atelier_id", atelierId);

  if (error) throw error;
}

export async function updateStatutCommande(id: string, atelierId: string, statut: StatutCommande) {
  const patch = { statut, mis_a_jour_le: new Date().toISOString() };
  try {
    await _remoteUpdateStatutCommande(id, atelierId, statut);
    await patchCommandeInCaches(atelierId, id, patch);
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchCommandeInCaches(atelierId, id, patch);
    await enqueueAction("updateStatutCommande", { id, atelierId, statut });
  }
}

registerActionHandler("updateStatutCommande", async (payload, idMap) => {
  const id = idMap[payload.id] || payload.id;
  await _remoteUpdateStatutCommande(id, payload.atelierId, payload.statut);
});

async function _remoteAddPaiement(
  atelierId: string,
  commandeId: string,
  montant: number,
  mode: ModePaiement,
  reference?: string
) {
  const supabase = createClient();
  const { error } = await supabase.from("paiements").insert({
    atelier_id: atelierId,
    commande_id: commandeId,
    montant,
    mode,
    reference_transaction: reference,
  });

  if (error) throw error;
}

export async function addPaiement(
  atelierId: string,
  commandeId: string,
  montant: number,
  mode: ModePaiement,
  reference?: string
) {
  try {
    await _remoteAddPaiement(atelierId, commandeId, montant, mode, reference);
    await appendPaiementInCaches(atelierId, commandeId, {
      id: genLocalId(),
      atelier_id: atelierId,
      commande_id: commandeId,
      montant,
      mode,
      reference_transaction: reference || null,
      cree_le: new Date().toISOString(),
    });
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await appendPaiementInCaches(atelierId, commandeId, {
      id: genLocalId(),
      atelier_id: atelierId,
      commande_id: commandeId,
      montant,
      mode,
      reference_transaction: reference || null,
      cree_le: new Date().toISOString(),
    });
    await enqueueAction("addPaiement", { atelierId, id: commandeId, montant, mode, reference });
  }
}

registerActionHandler("addPaiement", async (payload, idMap) => {
  const commandeId = idMap[payload.id] || payload.id;
  await _remoteAddPaiement(payload.atelierId, commandeId, payload.montant, payload.mode, payload.reference);
});

async function _remoteMarkNotifiee(id: string, atelierId: string) {
  const supabase = createClient();
  const { error } = await supabase.from("commandes").update({ notifiee: true }).eq("id", id).eq("atelier_id", atelierId);
  if (error) throw error;
}

export async function markNotifiee(id: string, atelierId: string) {
  try {
    await _remoteMarkNotifiee(id, atelierId);
    await patchCommandeInCaches(atelierId, id, { notifiee: true });
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchCommandeInCaches(atelierId, id, { notifiee: true });
    await enqueueAction("markNotifiee", { id, atelierId });
  }
}

registerActionHandler("markNotifiee", async (payload, idMap) => {
  const id = idMap[payload.id] || payload.id;
  await _remoteMarkNotifiee(id, payload.atelierId);
});

async function _remoteUpdateCommandeDetails(id: string, atelierId: string, data: Partial<Commande>) {
  const supabase = createClient();
  const { error } = await supabase
    .from("commandes")
    .update({
      modele: data.modele,
      prix: data.prix,
      date_livraison: data.date_livraison,
      note: data.note,
      mis_a_jour_le: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("atelier_id", atelierId);

  if (error) throw error;
}

export async function updateCommandeDetails(id: string, atelierId: string, data: Partial<Commande>) {
  const patch = { ...data, mis_a_jour_le: new Date().toISOString() };
  try {
    await _remoteUpdateCommandeDetails(id, atelierId, data);
    await patchCommandeInCaches(atelierId, id, patch);
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchCommandeInCaches(atelierId, id, patch);
    await enqueueAction("updateCommandeDetails", { id, atelierId, data });
  }
}

registerActionHandler("updateCommandeDetails", async (payload, idMap) => {
  const id = idMap[payload.id] || payload.id;
  await _remoteUpdateCommandeDetails(id, payload.atelierId, payload.data);
});

async function _remoteDeleteCommande(id: string, atelierId: string) {
  const supabase = createClient();
  const { error } = await supabase.from("commandes").delete().eq("id", id).eq("atelier_id", atelierId);
  if (error) throw error;
}

export async function deleteCommande(id: string, atelierId: string) {
  try {
    await _remoteDeleteCommande(id, atelierId);
    await patchCommandeInCaches(atelierId, id, null);
  } catch (err) {
    if (!isOfflineError(err)) throw err;
    await patchCommandeInCaches(atelierId, id, null);
    if (!isLocalId(id)) {
      await enqueueAction("deleteCommande", { id, atelierId });
    }
  }
}

registerActionHandler("deleteCommande", async (payload, idMap) => {
  const id = idMap[payload.id] || payload.id;
  await _remoteDeleteCommande(id, payload.atelierId);
});
