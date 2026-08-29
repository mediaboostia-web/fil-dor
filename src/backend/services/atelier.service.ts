import { createClient } from "../supabase/client";
import type { Atelier } from "../types/database.types";

export async function getAtelierSettings(atelierId: string): Promise<Atelier | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("ateliers")
    .select("*")
    .eq("id", atelierId)
    .single();

  if (error) return null;
  return data;
}

export async function updateAtelierSettings(
  atelierId: string,
  settings: Partial<Atelier>
) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("ateliers")
    .update({
      nom: settings.nom,
      telephone: settings.telephone,
      adresse: settings.adresse,
      devise: settings.devise || "FCFA",
      mis_a_jour_le: new Date().toISOString(),
    })
    .eq("id", atelierId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
