"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scissors,
  Lock,
  Mail,
  Phone,
  Building2,
  User,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  Star,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import { registerWithEmail } from "@/backend/services/auth.service";
import { useToast } from "@/frontend/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nomAtelier, setNomAtelier] = useState("");
  const [nomComplet, setNomComplet] = useState("");
  const [telephone, setTelephone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { session } = await registerWithEmail(
        email,
        password,
        nomAtelier,
        nomComplet,
        telephone
      );
      if (session) {
        showToast("Compte atelier créé avec succès !", "success");
        router.push("/dashboard");
      } else {
        showToast(
          "Compte créé ! Vérifiez votre email pour confirmer, puis connectez-vous.",
          "success"
        );
        router.push("/login");
      }
    } catch (err: any) {
      showToast(err.message || "Erreur lors de la création du compte", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#fdfbf7] flex items-stretch">
      {/* ================= COLONNE GAUCHE : FORMULAIRE D'INSCRIPTION (SANS SCROLL) ================= */}
      <div className="w-full lg:w-[48%] xl:w-[42%] h-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-y-auto">
        {/* Header / Logo */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#163a2c] flex items-center justify-center text-[#f2b33d] shadow-sm group-hover:scale-105 transition-transform">
              <Scissors className="w-4 h-4 rotate-45" />
            </div>
            <span className="font-display font-black text-base tracking-tight text-[#10251d]">
              Fil d'Or
            </span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="max-w-sm w-full mx-auto my-auto space-y-4 py-2">
          <div className="space-y-1">
            <h1 className="font-display font-black text-2xl sm:text-[26px] text-[#10251d] tracking-tight">
              Créer votre Atelier
            </h1>
            <p className="text-xs text-[#10251d]/60">
              Essai gratuit 14 jours • Sans carte bancaire
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Nom de l'atelier */}
            <div>
              <label className="block text-[11px] font-bold text-[#10251d] mb-1">
                Nom de votre Atelier
              </label>
              <input
                type="text"
                required
                value={nomAtelier}
                onChange={(e) => setNomAtelier(e.target.value)}
                placeholder="Ex : Atelier Étoile Couture"
                className="w-full px-3.5 py-2 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
              />
            </div>

            {/* Nom complet & Téléphone sur 2 colonnes */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#10251d] mb-1">
                  Votre Nom
                </label>
                <input
                  type="text"
                  required
                  value={nomComplet}
                  onChange={(e) => setNomComplet(e.target.value)}
                  placeholder="Moussa Diop"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#10251d] mb-1">
                  Téléphone WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="+221 77..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[11px] font-bold text-[#10251d] mb-1">
                Email professionnel
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tailleur@atelier.com"
                className="w-full px-3.5 py-2 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
              />
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-[11px] font-bold text-[#10251d] mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 pr-10 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs focus:outline-none focus:ring-2 focus:ring-[#163a2c] shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#10251d]/40 hover:text-[#10251d]"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Bouton Créer Atelier */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#163a2c] text-white font-bold text-xs hover:bg-[#1f4a38] transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#f2b33d]" />
                  <span>Création de l'atelier...</span>
                </>
              ) : (
                <>
                  <span>Démarrer Gratuitement 14 Jours</span>
                  <ArrowRight className="w-4 h-4 text-[#f2b33d]" />
                </>
              )}
            </button>
          </form>

          {/* Séparateur */}
          <div className="relative flex items-center justify-center my-3">
            <div className="border-t border-[#ece4cf] w-full" />
            <span className="bg-[#fdfbf7] px-3 text-[9px] font-bold uppercase tracking-wider text-[#10251d]/40 absolute">
              Ou continuer avec
            </span>
          </div>

          {/* Boutons Sociaux */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => showToast("Inscription Google disponible sur demande", "info")}
              className="py-2 px-3 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] hover:bg-[#f6f1e4] transition-all flex items-center justify-center gap-2 shadow-sm"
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
              onClick={() => showToast("Inscription WhatsApp disponible sur demande", "info")}
              className="py-2 px-3 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] hover:bg-[#f6f1e4] transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp</span>
            </button>
          </div>

          {/* Bascule vers Login */}
          <div className="text-center pt-1">
            <p className="text-xs text-[#10251d]/70">
              Déjà un compte ?{" "}
              <Link
                href="/login"
                className="font-bold text-[#163a2c] hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-[10px] text-[#10251d]/40 pt-2">
          <span>© 2026 Fil d'Or</span>
          <a href="#" className="hover:underline">
            Conditions & Confidentialité
          </a>
        </div>
      </div>

      {/* ================= COLONNE DROITE : PHOTO "IMAGE COUTURE" ================= */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[58%] h-full p-4 pl-0">
        <div className="w-full h-full rounded-[2.5rem] relative overflow-hidden shadow-2xl flex flex-col justify-between p-8 lg:p-12 text-white">
          {/* Image de Fond Haute Définition */}
          <img
            src="/image%20couture.jpg"
            alt="Atelier de Couture"
            className="absolute inset-0 w-full h-full object-cover object-center scale-105 filter brightness-95"
          />
          {/* Dégradé Élégant */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1c15]/95 via-[#122b21]/45 to-black/25" />

          {/* Badge Supérieur */}
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white font-mono text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>14 Jours d'Essai Offerts</span>
            </span>
          </div>

          {/* Carte Inférieure avec Titre & Points Forts */}
          <div className="relative z-10 space-y-4 max-w-xl">
            <h2 className="font-display font-black text-3xl lg:text-4xl text-white tracking-tight leading-tight drop-shadow-md">
              Rejoignez la nouvelle génération d'ateliers de couture.
            </h2>
            <p className="text-sm text-white/85 leading-relaxed drop-shadow">
              Gagnez des heures précieuses, éliminez les litiges d'acomptes et offrez une expérience prestigieuse à tous vos clients.
            </p>

            <div className="pt-2 flex items-center justify-between border-t border-white/20 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-bold text-white">Configuration en 2 min</span>
              </div>
              <span className="text-white/80 font-medium">Sans carte bancaire</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
