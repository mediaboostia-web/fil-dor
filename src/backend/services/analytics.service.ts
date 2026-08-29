import { createClient } from "../supabase/client";
import type { Commande } from "../types/database.types";

export async function getDashboardStats(atelierId: string) {
  const supabase = createClient();

  const { data: commandes, error } = await supabase
    .from("commandes")
    .select(`
      *,
      client:clients(*),
      paiements(*)
    `)
    .eq("atelier_id", atelierId)
    .order("cree_le", { ascending: false });

  if (error || !commandes) {
    return {
      encoursCount: 0,
      pretesCount: 0,
      totalCommandes: 0,
      commandesCeMois: 0,
      caTotal: 0,
      montantPaye: 0,
      montantRestant: 0,
      commandesRecentes: [],
      commandesUrgentes: [],
      commandes: [] as Commande[],
    };
  }

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let encoursCount = 0;
  let pretesCount = 0;
  let commandesCeMois = 0;
  let caTotal = 0;
  let montantPaye = 0;

  commandes.forEach((cmd) => {
    if (cmd.statut === "encours") encoursCount++;
    if (cmd.statut === "prete") pretesCount++;

    const d = new Date(cmd.cree_le);
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      commandesCeMois++;
    }

    caTotal += Number(cmd.prix || 0);

    const paid = (cmd.paiements || []).reduce(
      (sum: number, p: any) => sum + Number(p.montant || 0),
      0
    );
    montantPaye += paid;
  });

  const montantRestant = Math.max(0, caTotal - montantPaye);
  const commandesUrgentes = commandes.filter((c) => c.statut === "prete");
  const commandesRecentes = commandes.slice(0, 8);

  return {
    encoursCount,
    pretesCount,
    totalCommandes: commandes.length,
    commandesCeMois,
    caTotal,
    montantPaye,
    montantRestant,
    commandesRecentes,
    commandesUrgentes,
    commandes,
  };
}
