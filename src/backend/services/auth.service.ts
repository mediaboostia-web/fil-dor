import { createClient } from "../supabase/client";
import { cacheGet, cacheSet } from "@/frontend/lib/offlineDb";

export async function loginWithEmail(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function registerWithEmail(
  email: string,
  password: string,
  nomAtelier: string,
  nomComplet: string,
  telephone?: string
) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        nom_atelier: nomAtelier,
        nom_complet: nomComplet,
        telephone: telephone || "",
        role: "atelier_owner",
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function updateUserPassword(newPassword: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data;
}

export async function getCurrentProfile() {
  const supabase = createClient();
  // getSession() lit la session persistée localement, sans appel réseau :
  // indispensable pour que l'app reconnaisse l'utilisateur hors-ligne.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return null;

  const cacheKey = `profile:${user.id}`;

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*, ateliers(*)")
      .eq("id", user.id)
      .single();

    if (error) throw error;
    if (profile) await cacheSet(cacheKey, profile);
    return profile;
  } catch (err) {
    const cached = await cacheGet<any>(cacheKey);
    if (cached) return cached;
    throw err;
  }
}
