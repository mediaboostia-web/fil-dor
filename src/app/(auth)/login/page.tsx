"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scissors,
  Lock,
  Mail,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  Star,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { loginWithEmail } from "@/backend/services/auth.service";
import { useToast } from "@/frontend/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await loginWithEmail(email, password);
      showToast("Connexion réussie ! Bienvenue.", "success");

      if (
        data.user?.email === "admin@fildor.app" ||
        data.user?.user_metadata?.role === "super_admin"
      ) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch (err: any) {
      showToast(err.message || "Email ou mot de passe incorrect", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#fdfbf7] flex items-stretch">
      {/* ================= COLONNE GAUCHE : FORMULAIRE DE CONNEXION (SANS SCROLL) ================= */}
      <div className="w-full lg:w-[48%] xl:w-[42%] h-full flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        {/* Header / Logo */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-[#163a2c] flex items-center justify-center text-[#f2b33d] shadow-sm group-hover:scale-105 transition-transform">
              <Scissors className="w-4 h-4 rotate-45" />
            </div>
            <span className="font-display font-black text-lg tracking-tight text-[#10251d]">
              Fil d'Or
            </span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="max-w-sm w-full mx-auto my-auto space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#10251d] tracking-tight">
              Bon retour parmi nous
            </h1>
            <p className="text-xs sm:text-sm text-[#10251d]/60">
              Entrez vos identifiants pour accéder à votre atelier.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Champ Email */}
            <div>
              <label className="block text-xs font-bold text-[#10251d] mb-1.5">
                Email ou Numéro WhatsApp
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@atelier.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Champ Mot de passe */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#10251d]">
                  Mot de passe
                </label>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast("Contactez le support WhatsApp pour réinitialiser", "info");
                  }}
                  className="text-[11px] font-bold text-[#2e6b4f] hover:underline"
                >
                  Mot de passe oublié ?
                </a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] transition-all shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#10251d]/40 hover:text-[#10251d]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Se souvenir de moi */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#ece4cf] text-[#163a2c] focus:ring-[#163a2c] w-3.5 h-3.5"
              />
              <label htmlFor="remember" className="text-xs text-[#10251d]/70 cursor-pointer select-none">
                Se souvenir de moi
              </label>
            </div>

            {/* Bouton Connexion */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#f2b33d]" />
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight className="w-4 h-4 text-[#f2b33d]" />
                </>
              )}
            </button>
          </form>

          {/* Séparateur */}
          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-[#ece4cf] w-full" />
            <span className="bg-[#fdfbf7] px-3 text-[10px] font-bold uppercase tracking-wider text-[#10251d]/40 absolute">
              Ou continuer avec
            </span>
          </div>

          {/* Boutons Sociaux */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => showToast("Connexion Google disponible sur demande", "info")}
              className="py-2.5 px-3 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] hover:bg-[#f6f1e4] transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => showToast("Connexion WhatsApp disponible sur demande", "info")}
              className="py-2.5 px-3 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] hover:bg-[#f6f1e4] transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp</span>
            </button>
          </div>

          {/* Bascule vers Register */}
          <div className="text-center pt-2">
            <p className="text-xs text-[#10251d]/70">
              Vous n'avez pas de compte ?{" "}
              <Link
                href="/register"
                className="font-bold text-[#163a2c] hover:underline"
              >
                Créer un atelier
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-[11px] text-[#10251d]/40 pt-4">
          <span>© 2026 Fil d'Or</span>
          <a href="#" className="hover:underline">
            Politique de Confidentialité
          </a>
        </div>
      </div>

      {/* ================= COLONNE DROITE : PHOTO "LA COUTURE ET LA MODE INCLUSIVE" ================= */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[58%] h-full p-4 pl-0">
        <div className="w-full h-full rounded-[2.5rem] relative overflow-hidden shadow-2xl flex flex-col justify-between p-8 lg:p-12 text-white">
          {/* Image de Fond Haute Définition */}
          <img
            src="/La%20couture%20et%20la%20mode%20inclusive.jpg"
            alt="La couture et la mode inclusive"
            className="absolute inset-0 w-full h-full object-cover object-center scale-105 filter brightness-95"
          />
          {/* Dégradé Élégant */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1c15]/95 via-[#122b21]/40 to-black/20" />

          {/* Badge Supérieur */}
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-mono text-xs font-bold uppercase tracking-wider">
              <Scissors className="w-3.5 h-3.5 text-[#f2b33d]" />
              <span>Fil d'Or • Atelier Pro</span>
            </span>
          </div>

          {/* Carte Inférieure avec Titre & Preuve Sociale */}
          <div className="relative z-10 space-y-4 max-w-xl">
            <h2 className="font-display font-black text-3xl lg:text-4xl text-white tracking-tight leading-tight drop-shadow-md">
              L'excellence et la précision au service de votre art.
            </h2>
            <p className="text-sm text-white/85 leading-relaxed drop-shadow">
              Visualisez vos confections en cours, retrouvez chaque mensuration en 1 seconde et sécurisez 100% de vos acomptes.
            </p>

            <div className="pt-2 flex items-center justify-between border-t border-white/20 text-xs">
              <div className="flex items-center gap-2">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-white">+500 Ateliers en Afrique</span>
              </div>
              <span className="text-white/80 font-medium">« Chaque franc tracé »</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
