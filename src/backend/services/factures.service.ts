import { createClient } from "../supabase/client";
import type { Facture } from "../types/database.types";

export async function getFactures(atelierId: string): Promise<Facture[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("factures")
    .select("*, commande:commandes(*), client:clients(*)")
    .eq("atelier_id", atelierId)
    .order("cree_le", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function genererFactureOuRecu(
  atelierId: string,
  commandeId: string,
  clientId: string,
  numero: string,
  montantTotal: number,
  montantPaye: number,
  soldeRestant: number
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("factures")
    .insert({
      atelier_id: atelierId,
      commande_id: commandeId,
      client_id: clientId,
      numero,
      montant_total: montantTotal,
      montant_paye: montantPaye,
      solde_restant: soldeRestant,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
