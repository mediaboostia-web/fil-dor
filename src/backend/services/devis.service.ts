import { createClient } from "../supabase/client";
import type { Devis, StatutDevis } from "../types/database.types";
import { createCommande } from "./commandes.service";

export async function getDevis(atelierId: string): Promise<Devis[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("devis")
    .select("*, client:clients(*), photos:photos_tissus(*)")
    .eq("atelier_id", atelierId)
    .order("cree_le", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createDevis(
  atelierId: string,
  clientId: string,
  data: {
    numero: string;
    modele: string;
    description?: string;
    montant_estime: number;
    date_validite?: string;
    photos?: Array<{ url: string; label?: string }>;
  }
) {
  const supabase = createClient();

  const { data: newDevis, error: devisErr } = await supabase
    .from("devis")
    .insert({
      atelier_id: atelierId,
      client_id: clientId,
      numero: data.numero,
      modele: data.modele,
      description: data.description,
      montant_estime: data.montant_estime,
      date_validite: data.date_validite,
      statut: "brouillon",
    })
    .select()
    .single();

  if (devisErr) throw devisErr;

  if (data.photos && data.photos.length > 0) {
    const toInsert = data.photos.map((p) => ({
      atelier_id: atelierId,
      devis_id: newDevis.id,
      url: p.url,
      label: p.label || "Inspiration / Tissu",
    }));

    await supabase.from("photos_tissus").insert(toInsert);
  }

  return newDevis;
}

export async function updateStatutDevis(id: string, atelierId: string, statut: StatutDevis) {
  const supabase = createClient();
  const { error } = await supabase
    .from("devis")
    .update({ statut, mis_a_jour_le: new Date().toISOString() })
    .eq("id", id)
    .eq("atelier_id", atelierId);

  if (error) throw error;
}

export async function convertirDevisEnCommande(
  devisId: string,
  atelierId: string,
  dateLivraison: string,
  acompte?: { montant: number; mode: any }
) {
  const supabase = createClient();

  // 1. Récupérer le devis
  const { data: devis, error } = await supabase
    .from("devis")
    .select("*, photos:photos_tissus(*)")
    .eq("id", devisId)
    .eq("atelier_id", atelierId)
    .single();

  if (error || !devis) throw new Error("Devis introuvable");

  // 2. Créer la commande
  const numeroCmd = `CMD-${devis.numero.replace(/\D/g, "") || Date.now().toString().slice(-4)}`;
  const nouvelleCmd = await createCommande(atelierId, devis.client_id, {
    numero: numeroCmd,
    modele: devis.modele,
    prix: devis.montant_estime,
    date_livraison: dateLivraison,
    note: devis.description || undefined,
    acompte,
    photos: devis.photos?.map((p: any) => ({ url: p.url, label: p.label })),
  });

  // 3. Marquer le devis comme converti
  await updateStatutDevis(devisId, atelierId, "converti");

  return nouvelleCmd;
}
