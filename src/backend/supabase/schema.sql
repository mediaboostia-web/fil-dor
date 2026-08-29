-- ==============================================================================
-- SCHÉMA DE BASE DE DONNÉES FIL D'OR (SAAS MULTI-TENANT & SUPER-ADMIN)
-- Version Production avec RLS, Protection des Rôles et Buckets Storage
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. ENUMS
do $$ begin
  create type user_role as enum ('super_admin', 'atelier_owner', 'atelier_staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type subscription_plan as enum ('free_trial', 'pro_monthly', 'pro_yearly', 'master');
exception when duplicate_object then null; end $$;

do $$ begin
  create type subscription_status as enum ('trialing', 'active', 'past_due', 'canceled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type statut_devis as enum ('brouillon', 'envoye', 'accepte', 'refuse', 'converti');
exception when duplicate_object then null; end $$;

do $$ begin
  create type statut_commande as enum ('nouvelle', 'encours', 'prete', 'livree');
exception when duplicate_object then null; end $$;

do $$ begin
  create type mode_paiement as enum ('Espèces', 'Mobile Money', 'Carte Bancaire');
exception when duplicate_object then null; end $$;

-- MIGRATION (si le type mode_paiement existe déjà sur une base en production avec
-- les anciennes valeurs 'Wave'/'Orange Money'/'MTN MoMo'/'Virement') :
-- exécuter manuellement dans l'éditeur SQL Supabase, hors du create type ci-dessus
-- (Postgres ne permet pas de supprimer des valeurs d'enum, seulement de les renommer) :
--   alter type mode_paiement rename value 'Wave' to 'Mobile Money';
--   alter type mode_paiement rename value 'Virement' to 'Carte Bancaire';
-- ('Orange Money' et 'MTN MoMo' resteront des valeurs inutilisées de l'enum, sans impact.)

-- 3. TABLES

-- A. Table Profiles (Liée à auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role user_role not null default 'atelier_owner',
  nom_complet text,
  telephone text,
  cree_le timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- B. Table Ateliers (Tenants de l'application)
create table if not exists public.ateliers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  nom text not null,
  telephone text,
  adresse text,
  devise text not null default 'FCFA',
  plan subscription_plan not null default 'free_trial',
  plan_status subscription_status not null default 'trialing',
  plan_expires_at timestamptz default (now() + interval '14 days'),
  cree_le timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- C. Table Clients de l'Atelier
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  nom text not null,
  telephone text not null,
  notes text,
  cree_le timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- D. Table Mesures Corporelles
create table if not exists public.mesures (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  label text not null,
  valeur text not null,
  mis_a_jour_le timestamptz not null default now()
);

-- E. Table Devis (Estimations)
create table if not exists public.devis (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  numero text not null,
  modele text not null,
  description text,
  montant_estime numeric(12, 2) not null check (montant_estime >= 0),
  statut statut_devis not null default 'brouillon',
  date_validite date,
  cree_le timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- F. Table Commandes
create table if not exists public.commandes (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  devis_id uuid references public.devis(id) on delete set null,
  numero text not null,
  modele text not null,
  prix numeric(12, 2) not null check (prix >= 0),
  statut statut_commande not null default 'nouvelle',
  date_livraison date not null,
  note text,
  notifiee boolean not null default false,
  cree_le timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- G. Table Photos & Preuves de Tissus
create table if not exists public.photos_tissus (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  commande_id uuid references public.commandes(id) on delete cascade,
  devis_id uuid references public.devis(id) on delete cascade,
  url text not null,
  label text,
  cree_le timestamptz not null default now()
);

-- H. Table Paiements (Acomptes & Soldes)
create table if not exists public.paiements (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  commande_id uuid not null references public.commandes(id) on delete cascade,
  montant numeric(12, 2) not null check (montant > 0),
  mode mode_paiement not null,
  reference_transaction text,
  cree_le timestamptz not null default now()
);

-- I. Table Factures / Reçus Émis
create table if not exists public.factures (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  commande_id uuid not null references public.commandes(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  numero text not null,
  montant_total numeric(12, 2) not null,
  montant_paye numeric(12, 2) not null,
  solde_restant numeric(12, 2) not null,
  cree_le timestamptz not null default now()
);

-- J. Table Abonnements SaaS Plateforme (Gestion Super-Admin & Revenus)
create table if not exists public.saas_subscriptions (
  id uuid primary key default gen_random_uuid(),
  atelier_id uuid not null references public.ateliers(id) on delete cascade,
  plan subscription_plan not null,
  montant numeric(12, 2) not null,
  periode_debut timestamptz not null,
  periode_fin timestamptz not null,
  statut subscription_status not null,
  mode_reglement text,
  cree_le timestamptz not null default now()
);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.ateliers enable row level security;
alter table public.clients enable row level security;
alter table public.mesures enable row level security;
alter table public.devis enable row level security;
alter table public.commandes enable row level security;
alter table public.photos_tissus enable row level security;
alter table public.paiements enable row level security;
alter table public.factures enable row level security;
alter table public.saas_subscriptions enable row level security;

-- Helper : Fonction pour vérifier si l'utilisateur courant est super_admin
create or replace function public.is_super_admin()
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
end;
$$ language plpgsql security definer set search_path = public;

-- Helper : Obtenir les IDs des ateliers dont l'utilisateur est propriétaire
create or replace function public.get_user_atelier_ids()
returns setof uuid as $$
begin
  return query
  select id from public.ateliers
  where owner_id = auth.uid();
end;
$$ language plpgsql security definer set search_path = public;

-- Politiques Profiles
drop policy if exists "Les utilisateurs peuvent voir leur profil" on public.profiles;
create policy "Les utilisateurs peuvent voir leur profil" on public.profiles
  for select using (auth.uid() = id or public.is_super_admin());

drop policy if exists "Les utilisateurs peuvent modifier leur profil" on public.profiles;
create policy "Les utilisateurs peuvent modifier leur profil" on public.profiles
  for update using (auth.uid() = id or public.is_super_admin());

drop policy if exists "Les utilisateurs peuvent inserer leur profil" on public.profiles;
create policy "Les utilisateurs peuvent inserer leur profil" on public.profiles
  for insert with check (auth.uid() = id or public.is_super_admin());

-- Politiques Ateliers
drop policy if exists "Accès aux ateliers de l'utilisateur ou super admin" on public.ateliers;
create policy "Accès aux ateliers de l'utilisateur ou super admin" on public.ateliers
  for all using (owner_id = auth.uid() or public.is_super_admin());

-- Politiques Clients
drop policy if exists "Accès aux clients de son atelier" on public.clients;
create policy "Accès aux clients de son atelier" on public.clients
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Mesures
drop policy if exists "Accès aux mesures de son atelier" on public.mesures;
create policy "Accès aux mesures de son atelier" on public.mesures
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Devis
drop policy if exists "Accès aux devis de son atelier" on public.devis;
create policy "Accès aux devis de son atelier" on public.devis
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Commandes
drop policy if exists "Accès aux commandes de son atelier" on public.commandes;
create policy "Accès aux commandes de son atelier" on public.commandes
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Photos Tissus
drop policy if exists "Accès aux photos de son atelier" on public.photos_tissus;
create policy "Accès aux photos de son atelier" on public.photos_tissus
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Paiements
drop policy if exists "Accès aux paiements de son atelier" on public.paiements;
create policy "Accès aux paiements de son atelier" on public.paiements
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Factures
drop policy if exists "Accès aux factures de son atelier" on public.factures;
create policy "Accès aux factures de son atelier" on public.factures
  for all using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

-- Politiques Abonnements SaaS
drop policy if exists "Gestion des abonnements par super admin ou lecture par atelier" on public.saas_subscriptions;
create policy "Gestion des abonnements par super admin ou lecture par atelier" on public.saas_subscriptions
  for select using (atelier_id in (select public.get_user_atelier_ids()) or public.is_super_admin());

drop policy if exists "Modification abonnements par super admin uniquement" on public.saas_subscriptions;
create policy "Modification abonnements par super admin uniquement" on public.saas_subscriptions
  for all using (public.is_super_admin());

-- ==============================================================================
-- 5. TRIGGER DE SÉCURITÉ : EMPÊCHER L'AUTO-ÉLÉVATION DE PRIVILÈGES
-- ==============================================================================

create or replace function public.protect_profile_role()
returns trigger as $$
begin
  if new.role is distinct from old.role and not public.is_super_admin() then
    raise exception 'Seul un Super-Administrateur peut modifier le rôle.';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_profile_role_update on public.profiles;
create trigger on_profile_role_update
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- ==============================================================================
-- 6. TRIGGER AUTOMATIQUE SUPABASE AUTH (ROBUSTE)
-- ==============================================================================

create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_role user_role := 'atelier_owner';
  v_nom text;
  v_atelier_nom text;
  v_telephone text;
begin
  v_nom := coalesce(new.raw_user_meta_data->>'nom_complet', split_part(new.email, '@', 1));
  v_atelier_nom := coalesce(new.raw_user_meta_data->>'nom_atelier', 'Mon Atelier de Couture');
  v_telephone := new.raw_user_meta_data->>'telephone';

  if new.raw_user_meta_data->>'role' = 'super_admin' or new.email = 'admin@fildor.app' then
    v_role := 'super_admin';
  end if;

  insert into public.profiles (id, email, nom_complet, telephone, role)
  values (
    new.id,
    coalesce(new.email, 'contact@atelier.com'),
    v_nom,
    v_telephone,
    v_role
  )
  on conflict (id) do update set
    email = excluded.email,
    nom_complet = coalesce(excluded.nom_complet, public.profiles.nom_complet);

  if v_role = 'atelier_owner' then
    if not exists (select 1 from public.ateliers where owner_id = new.id) then
      insert into public.ateliers (owner_id, nom, telephone)
      values (
        new.id,
        v_atelier_nom,
        v_telephone
      );
    end if;
  end if;

  return new;
exception
  when others then
    raise warning 'Erreur handle_new_user: %', SQLERRM;
    return new;
end;
$$ language plpgsql security definer set search_path = public, auth;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==============================================================================
-- 7. BUCKET SUPABASE STORAGE (FABRICS) & POLICIES
-- ==============================================================================

insert into storage.buckets (id, name, public)
values ('fabrics', 'fabrics', true)
on conflict (id) do nothing;

drop policy if exists "Lecture publique des photos de tissus" on storage.objects;
create policy "Lecture publique des photos de tissus" on storage.objects
  for select using (bucket_id = 'fabrics');

drop policy if exists "Upload photos par utilisateurs connectes" on storage.objects;
create policy "Upload photos par utilisateurs connectes" on storage.objects
  for insert with check (bucket_id = 'fabrics' and auth.role() = 'authenticated');

-- ==============================================================================
-- 8. PERMISSIONS SUPABASE (GRANT)
-- ==============================================================================
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on all tables in schema public to postgres, anon, authenticated, service_role;
grant all on all routines in schema public to postgres, anon, authenticated, service_role;
grant all on all sequences in schema public to postgres, anon, authenticated, service_role;
