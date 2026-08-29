export type UserRole = 'super_admin' | 'atelier_owner' | 'atelier_staff';
export type SubscriptionPlan = 'free_trial' | 'pro_monthly' | 'pro_yearly' | 'master';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
export type StatutDevis = 'brouillon' | 'envoye' | 'accepte' | 'refuse' | 'converti';
export type StatutCommande = 'nouvelle' | 'encours' | 'prete' | 'livree';
export type ModePaiement = 'Mobile Money' | 'Carte Bancaire' | 'Espèces';

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  nom_complet: string | null;
  telephone: string | null;
  cree_le: string;
  mis_a_jour_le: string;
}

export interface Atelier {
  id: string;
  owner_id: string;
  nom: string;
  telephone: string | null;
  adresse: string | null;
  devise: string;
  plan: SubscriptionPlan;
  plan_status: SubscriptionStatus;
  plan_expires_at: string | null;
  cree_le: string;
  mis_a_jour_le: string;
}

export interface Client {
  id: string;
  atelier_id: string;
  nom: string;
  telephone: string;
  notes: string | null;
  cree_le: string;
  mis_a_jour_le: string;
  mesures?: Mesure[];
}

export interface Mesure {
  id: string;
  client_id: string;
  atelier_id: string;
  label: string;
  valeur: string;
  mis_a_jour_le: string;
}

export interface Devis {
  id: string;
  atelier_id: string;
  client_id: string;
  numero: string;
  modele: string;
  description: string | null;
  montant_estime: number;
  statut: StatutDevis;
  date_validite: string | null;
  cree_le: string;
  mis_a_jour_le: string;
  client?: Client;
  photos?: PhotoTissu[];
}

export interface Commande {
  id: string;
  atelier_id: string;
  client_id: string;
  devis_id: string | null;
  numero: string;
  modele: string;
  prix: number;
  statut: StatutCommande;
  date_livraison: string;
  note: string | null;
  notifiee: boolean;
  cree_le: string;
  mis_a_jour_le: string;
  client?: Client;
  paiements?: Paiement[];
  photos?: PhotoTissu[];
  mesures?: Mesure[];
}

export interface PhotoTissu {
  id: string;
  atelier_id: string;
  commande_id: string | null;
  devis_id: string | null;
  url: string;
  label: string | null;
  cree_le: string;
}

export interface Paiement {
  id: string;
  atelier_id: string;
  commande_id: string;
  montant: number;
  mode: ModePaiement;
  reference_transaction: string | null;
  cree_le: string;
}

export interface Facture {
  id: string;
  atelier_id: string;
  commande_id: string;
  client_id: string;
  numero: string;
  montant_total: number;
  montant_paye: number;
  solde_restant: number;
  cree_le: string;
  commande?: Commande;
  client?: Client;
}

export interface SaasSubscription {
  id: string;
  atelier_id: string;
  plan: SubscriptionPlan;
  montant: number;
  periode_debut: string;
  periode_fin: string;
  statut: SubscriptionStatus;
  mode_reglement: string | null;
  cree_le: string;
  atelier?: Atelier;
}

export interface AdminMetrics {
  totalAteliers: number;
  totalClients: number;
  totalCommandes: number;
  mrrEstime: number;
  volumeCommandesFCFA: number;
  ateliersActifs: Atelier[];
  dernieresInscriptions: Profile[];
}
