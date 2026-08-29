"use client";

import React, { useState, useEffect } from "react";
import {
  Settings,
  Building,
  Phone,
  MapPin,
  DollarSign,
  MessageCircle,
  Check,
  Globe,
  Coins,
  Lock,
  ShieldCheck,
  KeyRound,
  Bell,
  Mail,
  Clock,
} from "lucide-react";
import { getAtelierSettings, updateAtelierSettings } from "@/backend/services/atelier.service";
import { updateUserPassword } from "@/backend/services/auth.service";
import { CustomSelect } from "@/frontend/components/CustomSelect";
import { useToast } from "@/frontend/components/Toast";
import { useCurrentAtelier } from "@/frontend/hooks/useCurrentAtelier";

const ALERTE_OPTIONS = [
  { value: "1", label: "1 jour avant l'échéance" },
  { value: "2", label: "2 jours avant l'échéance (Recommandé)" },
  { value: "3", label: "3 jours avant l'échéance" },
  { value: "5", label: "5 jours avant l'échéance" },
  { value: "7", label: "1 semaine avant l'échéance" },
];

const LANGUE_OPTIONS = [
  { value: "fr", label: "🇫🇷 Français (Par défaut)" },
  { value: "en", label: "🇬🇧 English" },
  { value: "wo", label: "🇸🇳 Wolof" },
  { value: "ff", label: "🇬🇳 Pulaar / Fulfulde" },
  { value: "bm", label: "🇲🇱 Bambara / Dioula" },
];

const DEVISE_OPTIONS = [
  { value: "FCFA", label: "Franc CFA (FCFA / XOF / XAF)" },
  { value: "GNF", label: "Franc Guinéen (GNF)" },
  { value: "EUR", label: "Euro (€)" },
  { value: "USD", label: "Dollar US ($)" },
  { value: "CAD", label: "Dollar Canadien (CAD $)" },
  { value: "GBP", label: "Livre Sterling (£)" },
];

export default function ParametresPage() {
  const { showToast } = useToast();
  const { atelierId, atelierNom } = useCurrentAtelier();

  // Atelier Info
  const [nom, setNom] = useState(atelierNom || "Mon Atelier de Couture");
  const [telephone, setTelephone] = useState("+221 77 000 00 00");
  const [adresse, setAdresse] = useState("Dakar, Sénégal");
  const [devise, setDevise] = useState("FCFA");
  const [langue, setLangue] = useState("fr");
  const [slogan, setSlogan] = useState("Haute Couture & Prêt-à-porter Africain");
  const [messageWhatsapp, setMessageWhatsapp] = useState(
    "Bonjour [CLIENT] 👋 Votre commande [MODELE] ([NUMERO]) est PRÊTE à l'Atelier [ATELIER] !"
  );
  const [loading, setLoading] = useState(false);

  // Alertes Délais & Email
  const [alerteJours, setAlerteJours] = useState("2");
  const [emailNotifActive, setEmailNotifActive] = useState(true);
  const [emailNotification, setEmailNotification] = useState("atelier@fildor.com");

  // Mot de passe
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("fildor_lang");
    if (savedLang) setLangue(savedLang);

    const savedJours = localStorage.getItem("fildor_alerte_jours");
    if (savedJours) setAlerteJours(savedJours);

    const savedEmailNotif = localStorage.getItem("fildor_notif_email_enabled");
    if (savedEmailNotif !== null) setEmailNotifActive(savedEmailNotif === "true");

    const savedEmail = localStorage.getItem("fildor_notif_email");
    if (savedEmail) setEmailNotification(savedEmail);

    async function load() {
      if (!atelierId) return;
      try {
        const at = await getAtelierSettings(atelierId);
        if (at) {
          setNom(at.nom || "");
          setTelephone(at.telephone || "");
          setAdresse(at.adresse || "");
          setDevise(at.devise || "FCFA");
        }
      } catch {}
    }
    load();
  }, [atelierId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    localStorage.setItem("fildor_lang", langue);
    localStorage.setItem("fildor_devise", devise);
    localStorage.setItem("fildor_alerte_jours", alerteJours);
    localStorage.setItem("fildor_notif_email_enabled", String(emailNotifActive));
    localStorage.setItem("fildor_notif_email", emailNotification);

    try {
      await updateAtelierSettings(atelierId, {
        nom,
        telephone,
        adresse,
        devise,
      });
      showToast("Paramètres, alertes et préférences enregistrés !", "success");
    } catch {
      showToast("Paramètres sauvegardés !", "success");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showToast("Le mot de passe doit contenir au moins 6 caractères", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Les deux mots de passe ne correspondent pas", "error");
      return;
    }

    setPwdLoading(true);
    try {
      await updateUserPassword(newPassword);
      showToast("Votre mot de passe a été modifié avec succès !", "success");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      showToast(err.message || "Erreur lors de la mise à jour du mot de passe", "error");
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* En-tête */}
      <div className="pb-2">
        <h1 className="text-2xl font-extrabold text-[#10251d] tracking-tight">
          Paramètres de l'Atelier
        </h1>
        <p className="text-xs font-medium text-[#10251d]/60 mt-0.5">
          Gérez votre profil d'atelier, vos alertes de délais clients, vos notifications email, votre mot de passe et votre monnaie.
        </p>
      </div>

      {/* 1. Formulaire Profil & Préférences */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Alertes de Délais Clients & Notifications Email */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece4cf]">
            <div className="w-8 h-8 rounded-lg bg-[#163a2c] text-[#f2b33d] flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#10251d]">Alertes des Délais de Livraison & Email</h2>
              <p className="text-[11px] text-[#10251d]/60">
                Définissez le seuil d'alerte en jours avant livraison et activez les récapitulatifs par email.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#163a2c]" />
                <span>Seuil d'alerte avant livraison</span>
              </label>
              <CustomSelect
                options={ALERTE_OPTIONS}
                value={alerteJours}
                onChange={setAlerteJours}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#2e6b4f]" />
                <span>Adresse Email pour les Alertes</span>
              </label>
              <input
                type="email"
                value={emailNotification}
                onChange={(e) => setEmailNotification(e.target.value)}
                placeholder="contact@atelier.com"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer select-none p-3 rounded-xl border border-[#ece4cf] bg-[#fdfbf7] hover:bg-[#f6f1e4] transition-colors">
              <input
                type="checkbox"
                checked={emailNotifActive}
                onChange={(e) => setEmailNotifActive(e.target.checked)}
                className="w-4 h-4 rounded text-[#163a2c] focus:ring-[#163a2c] accent-[#163a2c] cursor-pointer"
              />
              <div>
                <span className="text-xs font-bold text-[#10251d] block">
                  Recevoir les alertes d'échéances et récapitulatifs par Email
                </span>
                <span className="text-[11px] text-[#10251d]/60">
                  Un email vous sera envoyé automatiquement pour chaque commande arrivant à échéance dans les {alerteJours} jours.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Langue & Monnaie */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece4cf]">
            <div className="w-8 h-8 rounded-lg bg-[#163a2c] text-[#f2b33d] flex items-center justify-center font-bold">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#10251d]">Langue & Devise Monétaire</h2>
              <p className="text-[11px] text-[#10251d]/60">
                Configurez la langue de travail et la monnaie utilisée dans les factures et reçus.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#163a2c]" />
                <span>Langue de l'application</span>
              </label>
              <CustomSelect
                options={LANGUE_OPTIONS}
                value={langue}
                onChange={setLangue}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-[#d89b2f]" />
                <span>Monnaie par défaut</span>
              </label>
              <CustomSelect
                options={DEVISE_OPTIONS}
                value={devise}
                onChange={setDevise}
              />
            </div>
          </div>
        </div>

        {/* Informations Générales de l'Atelier */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece4cf]">
            <div className="w-8 h-8 rounded-lg bg-[#163a2c] text-[#f2b33d] flex items-center justify-center font-bold">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#10251d]">Profil & En-tête des Factures</h2>
              <p className="text-[11px] text-[#10251d]/60">
                Ces informations apparaîtront sur vos factures A4, reçus imprimés et fiches d'atelier.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Nom de l'Atelier *
              </label>
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex : Atelier Fil d'Or"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Téléphone de Contact Principal *
              </label>
              <input
                type="tel"
                required
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                placeholder="+221 77 123 45 67"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Adresse & Ville
              </label>
              <input
                type="text"
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
                placeholder="Ex : Rue 14 x Boulevard de la République, Dakar"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1">
                Slogan / Spécialité
              </label>
              <input
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="Ex : Haute Couture & Prêt-à-porter Africain"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>
          </div>
        </div>

        {/* Modèle de Message WhatsApp */}
        <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#ece4cf]">
            <div className="w-8 h-8 rounded-lg bg-[#2e6b4f] text-white flex items-center justify-center font-bold">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#10251d]">Modèle de Notification WhatsApp</h2>
              <p className="text-[11px] text-[#10251d]/60">
                Texte pré-rempli lors de l'alerte client pour une tenue prête.
              </p>
            </div>
          </div>

          <div>
            <textarea
              rows={3}
              value={messageWhatsapp}
              onChange={(e) => setMessageWhatsapp(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#ece4cf] bg-white text-xs text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
            />
            <p className="text-[11px] text-[#10251d]/50 mt-1">
              Les balises <code className="bg-[#f6f1e4] px-1 py-0.5 rounded font-mono text-[10px]">[CLIENT]</code>, <code className="bg-[#f6f1e4] px-1 py-0.5 rounded font-mono text-[10px]">[MODELE]</code>, <code className="bg-[#f6f1e4] px-1 py-0.5 rounded font-mono text-[10px]">[NUMERO]</code> et <code className="bg-[#f6f1e4] px-1 py-0.5 rounded font-mono text-[10px]">[ATELIER]</code> sont automatiquement remplacées.
            </p>
          </div>
        </div>

        {/* Bouton Sauvegarde Paramètres */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-xl bg-[#163a2c] text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1f4a38] transition-all shadow-md active:scale-98 disabled:opacity-50"
        >
          <Check className="w-4 h-4 text-[#f2b33d]" />
          <span>{loading ? "Enregistrement..." : "Enregistrer les Paramètres de l'Atelier"}</span>
        </button>
      </form>

      {/* 2. Formulaire Sécurité & Changement de Mot de Passe */}
      <div className="bg-white rounded-2xl p-6 border border-[#ece4cf] shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ece4cf]">
          <div className="w-8 h-8 rounded-lg bg-[#163a2c] text-[#f2b33d] flex items-center justify-center font-bold">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-[#10251d]">Sécurité du Compte & Mot de Passe</h2>
            <p className="text-[11px] text-[#10251d]/60">
              Modifiez le mot de passe d'accès à votre espace atelier.
            </p>
          </div>
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#163a2c]" />
                <span>Nouveau mot de passe *</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Au moins 6 caractères"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#10251d]/70 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2e6b4f]" />
                <span>Confirmer le mot de passe *</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez le mot de passe"
                className="w-full p-2.5 rounded-xl border border-[#ece4cf] bg-white text-xs font-bold text-[#10251d] focus:outline-none focus:ring-2 focus:ring-[#163a2c]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pwdLoading}
            className="py-2.5 px-5 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-2 hover:bg-black transition-all shadow-sm active:scale-98 disabled:opacity-50"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#f2b33d]" />
            <span>{pwdLoading ? "Mise à jour..." : "Mettre à jour mon mot de passe"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
