import { createClient } from "../supabase/client";
import type { AdminMetrics, Atelier, Profile, SaasSubscription } from "../types/database.types";

export async function getAdminMetrics(): Promise<AdminMetrics> {
  const supabase = createClient();

  // 1. Total Ateliers
  const { count: countAteliers } = await supabase
    .from("ateliers")
    .select("*", { count: "exact", head: true });

  // 2. Total Clients
  const { count: countClients } = await supabase
    .from("clients")
    .select("*", { count: "exact", head: true });

  // 3. Total Commandes
  const { count: countCommandes } = await supabase
    .from("commandes")
    .select("*", { count: "exact", head: true });

  // 4. Volume global des commandes
  const { data: commandesData } = await supabase
    .from("commandes")
    .select("prix");

  const volumeTotal = (commandesData || []).reduce((sum, c) => sum + Number(c.prix || 0), 0);

  // 5. Abonnements SaaS & MRR estimé
  const { data: subData } = await supabase
    .from("saas_subscriptions")
    .select("montant")
    .eq("statut", "active");

  const mrrEstime = (subData || []).reduce((sum, s) => sum + Number(s.montant || 0), 0);

  // 6. Liste des derniers ateliers actifs
  const { data: ateliers } = await supabase
    .from("ateliers")
    .select("*")
    .order("cree_le", { ascending: false })
    .limit(10);

  // 7. Dernières inscriptions
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("cree_le", { ascending: false })
    .limit(5);

  return {
    totalAteliers: countAteliers || 0,
    totalClients: countClients || 0,
    totalCommandes: countCommandes || 0,
    mrrEstime,
    volumeCommandesFCFA: volumeTotal,
    ateliersActifs: ateliers || [],
    dernieresInscriptions: profiles || [],
  };
}

export async function getAllAteliers(): Promise<Atelier[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("ateliers")
    .select("*")
    .order("cree_le", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateAtelierPlan(
  atelierId: string,
  plan: any,
  planStatus: any
) {
  const supabase = createClient();
  const { error } = await supabase
    .from("ateliers")
    .update({
      plan,
      plan_status: planStatus,
      mis_a_jour_le: new Date().toISOString(),
    })
    .eq("id", atelierId);

  if (error) throw error;
}
